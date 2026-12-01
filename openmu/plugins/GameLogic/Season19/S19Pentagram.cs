// <copyright file="S19Pentagram.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Season19;

using System.Collections.Concurrent;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.AttributeSystem;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.Modules;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.GameLogic.Views.Modules;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.Persistence.EntityFramework;
using MUnique.OpenMU.PlugIns;
using Npgsql;

/// <summary>One pentagram of a character: its row, the item number (group 12) and whether it is the one worn.</summary>
/// <param name="Id">The row.</param>
/// <param name="Number">The item number.</param>
/// <param name="Worn">True for the pentagram in the pentagram slot.</param>
public readonly record struct S19PentagramRow(int Id, short Number, bool Worn);

/// <summary>One errtel of a character: its row, the item number (group 12), the pentagram row it sits in (0 none), its rank (1 to 5) and, by rank, its level (0 to 10) and the option it got (0 is the first of the rank).</summary>
/// <param name="Id">The row.</param>
/// <param name="Number">The item number.</param>
/// <param name="Host">The pentagram row, 0 when it is loose.</param>
/// <param name="Rank">The rank, 1 to 5.</param>
/// <param name="Levels">The level at each rank (index rank - 1); the ranks left behind keep theirs.</param>
/// <param name="Options">The option id at each rank (index rank - 1), 0 for the first one.</param>
public readonly record struct S19ErrtelRow(int Id, short Number, int Host, byte Rank, short[] Levels, short[] Options)
{
    /// <summary>The level of the current rank.</summary>
    public int Level => this.Levels[this.Rank - 1];
}

/// <summary>
/// The pentagrams and the errtels of each character, in <c>mu_plugins.pentagram</c> and <c>mu_plugins.errtel</c>. The pentagram slot and the
/// errtel slots are not part of the OpenMU inventory, so they live in these rows. Every change is one statement.
/// </summary>
public sealed class S19PentagramStore
{
    /// <summary>The most pentagrams and the most errtels a character keeps (a limit of this server, the data has none).</summary>
    public const int Limit = 32;

    private const string CreateSql = """
        CREATE SCHEMA IF NOT EXISTS mu_plugins;
        CREATE TABLE IF NOT EXISTS mu_plugins.pentagram (
            id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            character_id uuid NOT NULL,
            number smallint NOT NULL,
            worn boolean NOT NULL DEFAULT false);
        CREATE INDEX IF NOT EXISTS pentagram_character ON mu_plugins.pentagram (character_id);
        CREATE TABLE IF NOT EXISTS mu_plugins.errtel (
            id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            character_id uuid NOT NULL,
            number smallint NOT NULL,
            host integer NOT NULL DEFAULT 0);
        ALTER TABLE mu_plugins.errtel ADD COLUMN IF NOT EXISTS errtel_rank smallint NOT NULL DEFAULT 1;
        ALTER TABLE mu_plugins.errtel ADD COLUMN IF NOT EXISTS levels smallint[] NOT NULL DEFAULT '{0,0,0,0,0}';
        ALTER TABLE mu_plugins.errtel ADD COLUMN IF NOT EXISTS opts smallint[] NOT NULL DEFAULT '{0,0,0,0,0}';
        CREATE INDEX IF NOT EXISTS errtel_character ON mu_plugins.errtel (character_id);
        """;

    private string? _connectionString;

    private Task? _created;

    private S19PentagramStore()
    {
    }

    /// <summary>Gets the instance.</summary>
    public static S19PentagramStore Instance { get; } = new();

    private string ConnectionString => this._connectionString ??=
        new ConfigFileDatabaseConnectionStringProvider().GetConnectionSetting(typeof(EntityDataContext)).ConnectionString
        ?? throw new InvalidOperationException("OpenMU has no admin connection string.");

    /// <summary>Lists the pentagrams and the errtels of a character.</summary>
    public async ValueTask<(List<S19PentagramRow> Pentagrams, List<S19ErrtelRow> Errtels)> ListAsync(Guid character)
    {
        var pentagrams = new List<S19PentagramRow>();
        var errtels = new List<S19ErrtelRow>();
        await using (var command = await this.CommandAsync("SELECT id, number, worn FROM mu_plugins.pentagram WHERE character_id = @c ORDER BY id").ConfigureAwait(false))
        {
            command.Parameters.AddWithValue("c", character);
            await using var reader = await command.ExecuteReaderAsync().ConfigureAwait(false);
            while (await reader.ReadAsync().ConfigureAwait(false))
            {
                pentagrams.Add(new S19PentagramRow(reader.GetInt32(0), reader.GetInt16(1), reader.GetBoolean(2)));
            }
        }

        await using (var command = await this.CommandAsync("SELECT id, number, host, errtel_rank, levels, opts FROM mu_plugins.errtel WHERE character_id = @c ORDER BY id").ConfigureAwait(false))
        {
            command.Parameters.AddWithValue("c", character);
            await using var reader = await command.ExecuteReaderAsync().ConfigureAwait(false);
            while (await reader.ReadAsync().ConfigureAwait(false))
            {
                errtels.Add(new S19ErrtelRow(reader.GetInt32(0), reader.GetInt16(1), reader.GetInt32(2), (byte)reader.GetInt16(3), reader.GetFieldValue<short[]>(4), reader.GetFieldValue<short[]>(5)));
            }
        }

        return (pentagrams, errtels);
    }

    /// <summary>Adds a pentagram or an errtel; false when the character already has <see cref="Limit"/> of that kind.</summary>
    public async ValueTask<bool> AddAsync(Guid character, short number, bool pentagram)
    {
        var table = pentagram ? "mu_plugins.pentagram" : "mu_plugins.errtel";
        var columns = pentagram ? "(character_id, number) SELECT @c, @n" : "(character_id, number, opts) SELECT @c, @n, ARRAY[@o, 0, 0, 0, 0]::smallint[]";
        await using var command = await this.CommandAsync($"INSERT INTO {table} {columns} WHERE (SELECT count(*) FROM {table} WHERE character_id = @c) < @limit RETURNING id").ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("n", number);
        if (!pentagram)
        {
            command.Parameters.AddWithValue("o", S19ErrtelRules.Roll(number, 1));
        }

        command.Parameters.AddWithValue("limit", Limit);
        return await command.ExecuteScalarAsync().ConfigureAwait(false) is not null;
    }

    /// <summary>Raises the level of the errtel at its rank by one, when it is loose, at that rank and level and below level 10; false when nothing changed.</summary>
    public async ValueTask<bool> LevelUpAsync(Guid character, int id, int rank, int level)
    {
        await using var command = await this.CommandAsync("""
            UPDATE mu_plugins.errtel SET levels[@k] = levels[@k] + 1
            WHERE id = @e AND character_id = @c AND host = 0 AND errtel_rank = @k AND levels[@k] = @l AND levels[@k] < 10
            RETURNING id
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("e", id);
        command.Parameters.AddWithValue("k", rank);
        command.Parameters.AddWithValue("l", (short)level);
        return await command.ExecuteScalarAsync().ConfigureAwait(false) is not null;
    }

    /// <summary>
    /// Raises the rank of <paramref name="left"/> and spends <paramref name="right"/> (same item, both loose, at that rank and from level
    /// 7 up): the left one keeps its options, gets <paramref name="option"/> at the new rank and starts it at level 0. False when nothing changed.
    /// </summary>
    public async ValueTask<bool> RankUpAsync(Guid character, int left, int right, short number, int rank, short option)
    {
        await using var command = await this.CommandAsync("""
            WITH gone AS (
                DELETE FROM mu_plugins.errtel
                WHERE id = @r AND @l <> @r AND character_id = @c AND number = @n AND host = 0 AND errtel_rank = @k AND levels[@k] >= 7
                  AND EXISTS (SELECT 1 FROM mu_plugins.errtel WHERE id = @l AND character_id = @c AND number = @n AND host = 0 AND errtel_rank = @k AND levels[@k] >= 7)
                RETURNING id),
            raised AS (
                UPDATE mu_plugins.errtel SET errtel_rank = errtel_rank + 1, opts[@k + 1] = @o
                WHERE id = @l AND EXISTS (SELECT 1 FROM gone) RETURNING id)
            SELECT count(*) FROM raised
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("l", left);
        command.Parameters.AddWithValue("r", right);
        command.Parameters.AddWithValue("n", number);
        command.Parameters.AddWithValue("k", rank);
        command.Parameters.AddWithValue("o", option);
        return Convert.ToInt64(await command.ExecuteScalarAsync().ConfigureAwait(false)) > 0;
    }

    /// <summary>Destroys an errtel of the character.</summary>
    public async ValueTask DeleteAsync(Guid character, int id)
    {
        await using var command = await this.CommandAsync("DELETE FROM mu_plugins.errtel WHERE id = @e AND character_id = @c").ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("e", id);
        await command.ExecuteNonQueryAsync().ConfigureAwait(false);
    }

    /// <summary>Wears a pentagram of the character and takes off the one that was worn; id 0 only takes it off. False when it is not the character's.</summary>
    public async ValueTask<bool> WearAsync(Guid character, int id)
    {
        await using var command = await this.CommandAsync("""
            WITH freed AS (UPDATE mu_plugins.pentagram SET worn = false WHERE character_id = @c AND worn AND id <> @id RETURNING id),
                 put AS (UPDATE mu_plugins.pentagram SET worn = true WHERE id = @id AND character_id = @c RETURNING id)
            SELECT count(*) FROM put
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("id", id);
        return id == 0 || Convert.ToInt64(await command.ExecuteScalarAsync().ConfigureAwait(false)) > 0;
    }

    /// <summary>Puts a loose errtel into a pentagram of the character (host 0 takes it out); false when either is not the character's.</summary>
    public async ValueTask<bool> HostAsync(Guid character, int errtel, int host)
    {
        await using var command = await this.CommandAsync("""
            UPDATE mu_plugins.errtel SET host = @h WHERE id = @e AND character_id = @c
              AND (@h = 0 OR EXISTS (SELECT 1 FROM mu_plugins.pentagram WHERE id = @h AND character_id = @c))
            RETURNING id
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("e", errtel);
        command.Parameters.AddWithValue("h", host);
        return await command.ExecuteScalarAsync().ConfigureAwait(false) is not null;
    }

    private async ValueTask<NpgsqlCommand> CommandAsync(string sql)
    {
        await (this._created ??= this.CreateAsync()).ConfigureAwait(false);
        var connection = new NpgsqlConnection(this.ConnectionString);
        await connection.OpenAsync().ConfigureAwait(false);
        return new NpgsqlCommand(sql, connection);
    }

    private async Task CreateAsync()
    {
        try
        {
            await using var connection = new NpgsqlConnection(this.ConnectionString);
            await connection.OpenAsync().ConfigureAwait(false);
            await using var command = new NpgsqlCommand(CreateSql, connection);
            await command.ExecuteNonQueryAsync().ConfigureAwait(false);
        }
        catch
        {
            this._created = null;
            throw;
        }
    }
}

/// <summary>The rules of the errtel ranks and levels (Item/Pentagram): the options, the chances and what Adniel asks.</summary>
internal static class S19ErrtelRules
{
    /// <summary>The level from which two errtels can be joined into the next rank.</summary>
    public const int RankUpLevel = 7;

    /// <summary>The top level of a rank.</summary>
    public const int MaxLevel = 10;

    /// <summary>The Elemental Rune (group 12) Adniel asks for each level.</summary>
    public const short Rune = 288;

    /// <summary>The highest rank of an errtel item.</summary>
    public static int MaxRank(short number)
    {
        var rank = 1;
        while (S19ErrtelCatalog.Options.ContainsKey((number, (byte)(rank + 1))))
        {
            rank++;
        }

        return rank;
    }

    /// <summary>The option an errtel gets when it reaches a rank, drawn by the chance of each (the first one when they do not add up).</summary>
    public static short Roll(short number, int rank)
    {
        if (!S19ErrtelCatalog.Options.TryGetValue((number, (byte)rank), out var options))
        {
            return 0;
        }

        var roll = Rand.NextInt(0, 10000);
        foreach (var option in options)
        {
            roll -= option.Rate;
            if (roll < 0)
            {
                return option.Option;
            }
        }

        return options[0].Option;
    }

    /// <summary>The option the errtel has at a rank (id 0 is the first of the rank), or null.</summary>
    public static S19ErrtelOption? OptionAt(S19ErrtelRow errtel, int rank)
    {
        if (!S19ErrtelCatalog.Options.TryGetValue((errtel.Number, (byte)rank), out var options))
        {
            return null;
        }

        var id = errtel.Options[rank - 1];
        return options.FirstOrDefault(o => o.Option == id) is { Values: not null } found ? found : options[0];
    }

    /// <summary>The chance out of 10000 to reach the next level, or 0 at the top level.</summary>
    public static int LevelUpRate(S19ErrtelRow errtel)
        => errtel.Level >= MaxLevel || OptionAt(errtel, errtel.Rank) is not { } option ? 0 : option.UpgradeRates[errtel.Level + 1];

    /// <summary>The elemental damage and defense the options of the errtel give at the levels they have.</summary>
    public static (int Damage, int Defense) OptionTotals(S19ErrtelRow errtel)
    {
        int damage = 0, defense = 0;
        for (var rank = 1; rank <= errtel.Rank; rank++)
        {
            if (OptionAt(errtel, rank) is { } option)
            {
                var value = option.Values[errtel.Levels[rank - 1]];
                damage += option.Kind == 1 ? value : 0;
                defense += option.Kind == 2 ? value : 0;
            }
        }

        return (damage, defense);
    }

    /// <summary>The texts of the options of the errtel, one per rank.</summary>
    public static IEnumerable<string> Texts(S19ErrtelRow errtel)
    {
        for (var rank = 1; rank <= errtel.Rank; rank++)
        {
            if (OptionAt(errtel, rank) is { } option)
            {
                yield return option.Text.Replace("%d", option.Values[errtel.Levels[rank - 1]].ToString(System.Globalization.CultureInfo.InvariantCulture));
            }
        }
    }
}

/// <summary>
/// What the worn pentagram and the errtels in it give the character: their elemental damage as attack and their elemental defense as
/// defense (the data of ItemList.xml) plus the plain Elemental Damage and Defense options of the errtels at their rank and level. Without the elemental combat, the options of the pentagram and the advantage between elements do nothing yet.
/// </summary>
public static class S19PentagramEffects
{
    private static readonly ConditionalWeakTable<IAttributeSystem, SimpleElement[]> Applied = new();

    private static readonly AttributeDefinition[][] Targets =
    [
        [Stats.MinimumPhysBaseDmg, Stats.MinimumWizBaseDmg, Stats.MinimumCurseBaseDmg, Stats.MaximumPhysBaseDmg, Stats.MaximumWizBaseDmg, Stats.MaximumCurseBaseDmg],
        [Stats.DefenseBase],
    ];

    /// <summary>The elemental damage and defense of the worn pentagram and its errtels.</summary>
    public static (int Damage, int Defense) Totals(IEnumerable<S19PentagramRow> pentagrams, IEnumerable<S19ErrtelRow> errtels, int level)
    {
        var worn = pentagrams.FirstOrDefault(p => p.Worn);
        if (worn.Id == 0 || !S19PentagramCatalog.Pentagrams.TryGetValue(worn.Number, out var p) || level < p.ReqLevel)
        {
            return (0, 0);
        }

        var damage = p.Damage;
        var defense = p.Defense;
        foreach (var e in errtels.Where(e => e.Host == worn.Id && S19PentagramCatalog.Errtels.ContainsKey(e.Number)))
        {
            var (optionDamage, optionDefense) = S19ErrtelRules.OptionTotals(e);
            damage += S19PentagramCatalog.Errtels[e.Number].Damage + optionDamage;
            defense += S19PentagramCatalog.Errtels[e.Number].Defense + optionDefense;
        }

        return (damage, defense);
    }

    /// <summary>Sets the bonuses of the player from the pentagram it wears.</summary>
    public static void Apply(Player player, IEnumerable<S19PentagramRow> pentagrams, IEnumerable<S19ErrtelRow> errtels)
    {
        if (player.Attributes is not { } attributes)
        {
            return;
        }

        var elements = Applied.GetValue(attributes, a =>
        {
            var created = new SimpleElement[Targets.Length];
            for (var i = 0; i < created.Length; i++)
            {
                created[i] = new SimpleElement(0, AggregateType.AddRaw);
                foreach (var stat in Targets[i])
                {
                    a.AddElement(created[i], stat);
                }
            }

            return created;
        });

        var (damage, defense) = Totals(pentagrams, errtels, (int)attributes[Stats.Level] + (int)attributes[Stats.MasterLevel]);
        elements[0].Value = damage;
        elements[1].Value = defense;
    }
}

/// <summary>
/// The pentagrams of the Season 19 for the client module <c>pentagram</c>. Payloads from the client: <c>0</c> asks for the state;
/// <c>1, id (4)</c> wears a pentagram (id 0 takes it off); <c>2, inventory slot</c> stores the pentagram or errtel of the inventory;
/// <c>3, errtel (4), pentagram (4)</c> puts an errtel into a pentagram; <c>4, errtel (4)</c> takes it out. Answers: <c>0, count (2), then per
/// pentagram id (4), number (2), worn; then count (2) and per errtel id (4), number (2), host (4); then count (1) and per item in the
/// inventory its slot and number (2); then the elemental damage and defense now (2 each)</c>; <c>1, result</c> of a store: 0 stored, 1 full,
/// 2 not a pentagram or errtel; <c>2, result</c> of wearing: 0 worn, 1 level too low, 2 not the character's; <c>3, result</c> of an errtel move:
/// 0 done, 1 that kind is already in the pentagram, 2 not the character's, 3 the Radiance slot is locked, 4 the errtel broke taking it out.
/// Adniel: <c>5, errtel (4)</c> raises its level; <c>6, left (4), right (4)</c> joins two errtels into the next rank. Per errtel the state adds
/// <c>rank, level, chance to level up (2, out of 10000, 0 at the top), zen and runes of the level up (4, 1), zen of the rank up (4, 0 at the top rank),
/// then count (1) and per option its text (1 length, UTF-8)</c>; after the damage and defense come the Elemental Runes carried (2).
/// <c>4, result, level</c> answers a level up: 0 raised, 1 failed, 2 refused, 3 not enough zen, 4 not enough runes; <c>5, result</c> a rank up: 0 done,
/// 1 refused, 2 at the top rank, 3 not enough zen.
/// </summary>
[PlugIn]
[Display(Name = "Season 19 Pentagrams", Description = "The pentagram slot and the errtels of the Season 19 (client module pentagram).")]
[Guid("d27e5a90-4c18-4b63-9f01-8e6b3a7d52c4")]
public class S19Pentagram : IModulePacketPlugIn, IPlayerStateChangedPlugIn
{
    private const string ModuleId = "pentagram";

    /// <inheritdoc />
    public string Key => ModuleId;

    /// <inheritdoc />
    public async ValueTask PlayerStateChangedAsync(Player player, State previousState, State currentState)
    {
        if (player.SelectedCharacter is { } character && currentState == PlayerState.EnteredWorld && previousState == PlayerState.CharacterSelection)
        {
            try
            {
                await RefreshAsync(player, character).ConfigureAwait(false);
            }
            catch (Exception ex)
            {
                player.Logger.LogError(ex, "Pentagram options could not be set for {Character}", character.Name);
            }
        }
    }

    /// <inheritdoc />
    public async ValueTask HandlePacketAsync(Player player, ReadOnlyMemory<byte> payload)
    {
        if (payload.Length == 0 || player.SelectedCharacter is not { } character || player.PlayerState.CurrentState != PlayerState.EnteredWorld)
        {
            return;
        }

        switch (payload.Span[0])
        {
            case 1 when payload.Length >= 5:
                await WearAsync(player, character, BitConverter.ToInt32(payload.Span.Slice(1, 4))).ConfigureAwait(false);
                break;
            case 2 when payload.Length >= 2:
                await StoreAsync(player, character, payload.Span[1]).ConfigureAwait(false);
                break;
            case 3 when payload.Length >= 9:
                await MoveAsync(player, character, BitConverter.ToInt32(payload.Span.Slice(1, 4)), BitConverter.ToInt32(payload.Span.Slice(5, 4))).ConfigureAwait(false);
                break;
            case 4 when payload.Length >= 5:
                await MoveAsync(player, character, BitConverter.ToInt32(payload.Span.Slice(1, 4)), 0).ConfigureAwait(false);
                break;
            case 5 when payload.Length >= 5:
                await LevelUpAsync(player, character, BitConverter.ToInt32(payload.Span.Slice(1, 4))).ConfigureAwait(false);
                break;
            case 6 when payload.Length >= 9:
                await RankUpAsync(player, character, BitConverter.ToInt32(payload.Span.Slice(1, 4)), BitConverter.ToInt32(payload.Span.Slice(5, 4))).ConfigureAwait(false);
                break;
        }

        await RefreshAsync(player, character).ConfigureAwait(false);
    }

    private static int LevelOf(Player player) => (int)(player.Attributes?[Stats.Level] ?? 0) + (int)(player.Attributes?[Stats.MasterLevel] ?? 0);

    private static async ValueTask RefreshAsync(Player player, Character character)
    {
        var (pentagrams, errtels) = await S19PentagramStore.Instance.ListAsync(character.Id).ConfigureAwait(false);
        S19PentagramEffects.Apply(player, pentagrams, errtels);

        var bytes = new List<byte> { 0, (byte)pentagrams.Count, (byte)(pentagrams.Count >> 8) };
        foreach (var p in pentagrams)
        {
            bytes.AddRange(BitConverter.GetBytes(p.Id));
            bytes.AddRange(BitConverter.GetBytes(p.Number));
            bytes.Add((byte)(p.Worn ? 1 : 0));
        }

        bytes.AddRange(BitConverter.GetBytes((short)errtels.Count));
        foreach (var e in errtels)
        {
            bytes.AddRange(BitConverter.GetBytes(e.Id));
            bytes.AddRange(BitConverter.GetBytes(e.Number));
            bytes.AddRange(BitConverter.GetBytes(e.Host));
            bytes.Add(e.Rank);
            bytes.Add((byte)e.Level);
            bytes.AddRange(BitConverter.GetBytes((short)S19ErrtelRules.LevelUpRate(e)));
            var step = e.Level < S19ErrtelRules.MaxLevel ? S19ErrtelCatalog.LevelUp[e.Level] : (Zen: 0, Runes: 0);
            bytes.AddRange(BitConverter.GetBytes(step.Zen));
            bytes.Add((byte)step.Runes);
            bytes.AddRange(BitConverter.GetBytes(e.Rank < S19ErrtelRules.MaxRank(e.Number) ? S19ErrtelCatalog.RankUp[e.Rank] : 0));
            var texts = S19ErrtelRules.Texts(e).Take(255).Select(s => System.Text.Encoding.UTF8.GetBytes(s)).ToList();
            bytes.Add((byte)texts.Count);
            foreach (var text in texts)
            {
                bytes.Add((byte)Math.Min(text.Length, 255));
                bytes.AddRange(text.Take(255));
            }
        }

        var carried = player.Inventory?.Items
            .Where(i => i.Definition is { Group: 12 } d && (S19PentagramCatalog.Pentagrams.ContainsKey((short)d.Number) || S19PentagramCatalog.Errtels.ContainsKey((short)d.Number)))
            .Take(255).ToList() ?? [];
        bytes.Add((byte)carried.Count);
        foreach (var item in carried)
        {
            bytes.Add(item.ItemSlot);
            bytes.AddRange(BitConverter.GetBytes((short)item.Definition!.Number));
        }

        var (damage, defense) = S19PentagramEffects.Totals(pentagrams, errtels, LevelOf(player));
        bytes.AddRange(BitConverter.GetBytes((short)Math.Min(damage, short.MaxValue)));
        bytes.AddRange(BitConverter.GetBytes((short)Math.Min(defense, short.MaxValue)));
        bytes.AddRange(BitConverter.GetBytes((short)Math.Min(S19Earring.Count(player, 12, S19ErrtelRules.Rune), short.MaxValue)));
        var payload = bytes.ToArray();
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, payload)).ConfigureAwait(false);
    }

    private static async ValueTask StoreAsync(Player player, Character character, byte slot)
    {
        byte result = 2;
        if (player.Inventory?.GetItem(slot) is { Definition: { Group: 12 } definition } item)
        {
            var number = (short)definition.Number;
            var isPentagram = S19PentagramCatalog.Pentagrams.ContainsKey(number);
            if (isPentagram || S19PentagramCatalog.Errtels.ContainsKey(number))
            {
                if (await S19PentagramStore.Instance.AddAsync(character.Id, number, isPentagram).ConfigureAwait(false))
                {
                    await player.DestroyInventoryItemAsync(item).ConfigureAwait(false);
                    result = 0;
                }
                else
                {
                    result = 1;
                }
            }
        }

        byte[] reply = [1, result];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }

    private static async ValueTask WearAsync(Player player, Character character, int id)
    {
        byte result = 2;
        if (id == 0)
        {
            result = await S19PentagramStore.Instance.WearAsync(character.Id, 0).ConfigureAwait(false) ? (byte)0 : (byte)2;
        }
        else if ((await S19PentagramStore.Instance.ListAsync(character.Id).ConfigureAwait(false)).Pentagrams.FirstOrDefault(p => p.Id == id) is { Id: > 0 } row
            && S19PentagramCatalog.Pentagrams.TryGetValue(row.Number, out var info))
        {
            if (LevelOf(player) < info.ReqLevel)
            {
                result = 1;
            }
            else if (await S19PentagramStore.Instance.WearAsync(character.Id, id).ConfigureAwait(false))
            {
                result = 0;
            }
        }

        byte[] reply = [2, result];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }

    /// <summary>The chance (percent) to take the errtel out whole: PentagramJewelRemove.xml by level (rows) and slot (columns).</summary>
    private static int RemoveChance(S19ErrtelRow errtel, int kind) => S19ErrtelCatalog.Remove[errtel.Level][kind] / 100;

    private static async ValueTask LevelUpAsync(Player player, Character character, int id)
    {
        byte result = 2;
        byte level = 0;
        var (_, errtels) = await S19PentagramStore.Instance.ListAsync(character.Id).ConfigureAwait(false);
        if (errtels.FirstOrDefault(e => e.Id == id) is { Id: > 0, Host: 0 } errtel && S19ErrtelRules.LevelUpRate(errtel) > 0)
        {
            level = (byte)errtel.Level;
            var (zen, runes) = S19ErrtelCatalog.LevelUp[errtel.Level];
            if (S19Earring.Count(player, 12, S19ErrtelRules.Rune) < runes)
            {
                result = 4;
            }
            else if (!player.TryRemoveMoney(zen))
            {
                result = 3;
            }
            else
            {
                await S19Earring.TakeAsync(player, 12, S19ErrtelRules.Rune, runes).ConfigureAwait(false);
                if (Rand.NextInt(0, 10000) < S19ErrtelRules.LevelUpRate(errtel))
                {
                    result = await S19PentagramStore.Instance.LevelUpAsync(character.Id, id, errtel.Rank, errtel.Level).ConfigureAwait(false) ? (byte)0 : (byte)2;
                    level = (byte)(level + (result == 0 ? 1 : 0));
                }
                else
                {
                    result = 1;
                }
            }
        }

        byte[] reply = [4, result, level];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }

    private static async ValueTask RankUpAsync(Player player, Character character, int leftId, int rightId)
    {
        byte result = 1;
        var (_, errtels) = await S19PentagramStore.Instance.ListAsync(character.Id).ConfigureAwait(false);
        var left = errtels.FirstOrDefault(e => e.Id == leftId);
        var right = errtels.FirstOrDefault(e => e.Id == rightId);
        if (left.Id > 0 && right.Id > 0 && left.Id != right.Id && left.Host == 0 && right.Host == 0 && left.Number == right.Number
            && left.Rank == right.Rank && left.Level >= S19ErrtelRules.RankUpLevel && right.Level >= S19ErrtelRules.RankUpLevel)
        {
            if (left.Rank >= S19ErrtelRules.MaxRank(left.Number))
            {
                result = 2;
            }
            else if (!player.TryRemoveMoney(S19ErrtelCatalog.RankUp[left.Rank]))
            {
                result = 3;
            }
            else if (await S19PentagramStore.Instance.RankUpAsync(character.Id, leftId, rightId, left.Number, left.Rank, S19ErrtelRules.Roll(left.Number, left.Rank + 1)).ConfigureAwait(false))
            {
                result = 0;
            }
        }

        byte[] reply = [5, result];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }

    private static async ValueTask MoveAsync(Player player, Character character, int errtelId, int host)
    {
        byte result = 2;
        var (_, errtels) = await S19PentagramStore.Instance.ListAsync(character.Id).ConfigureAwait(false);
        if (errtels.FirstOrDefault(e => e.Id == errtelId) is { Id: > 0 } errtel && S19PentagramCatalog.Errtels.TryGetValue(errtel.Number, out var info))
        {
            if (host != 0 && info.Kind == 4)
            {
                result = 3;
            }
            else if (host != 0 && errtels.Any(e => e.Host == host && e.Id != errtelId && S19PentagramCatalog.Errtels.TryGetValue(e.Number, out var other) && other.Kind == info.Kind))
            {
                result = 1;
            }
            else if (host == 0 && errtel.Host != 0 && !Rand.NextRandomBool(RemoveChance(errtel, info.Kind)))
            {
                await S19PentagramStore.Instance.DeleteAsync(character.Id, errtelId).ConfigureAwait(false);
                result = 4;
            }
            else if (await S19PentagramStore.Instance.HostAsync(character.Id, errtelId, host).ConfigureAwait(false))
            {
                result = 0;
            }
        }

        byte[] reply = [3, result];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }
}
