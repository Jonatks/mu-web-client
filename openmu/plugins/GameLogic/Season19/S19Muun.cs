// <copyright file="S19Muun.cs" company="MUnique">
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
using MUnique.OpenMU.GameLogic.Views.Modules;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.Persistence.EntityFramework;
using MUnique.OpenMU.PlugIns;
using Npgsql;

/// <summary>One Muun of the Muun inventory: its row, the item number (group 15), level 1 to 5, the seconds of life left (negative once over) and the slot it is in (0 none, 1 main, 2 sub).</summary>
/// <param name="Id">The row.</param>
/// <param name="Number">The item number.</param>
/// <param name="Level">The level, 1 to 5.</param>
/// <param name="SecondsLeft">The seconds of life left.</param>
/// <param name="Slot">0 not equipped, 1 main, 2 sub.</param>
public readonly record struct S19MuunRow(int Id, short Number, byte Level, int SecondsLeft, byte Slot);

/// <summary>
/// The Muun inventory of each character, in <c>mu_plugins.muun</c>. Every change is one statement, so a Muun is in one place only.
/// </summary>
public sealed class S19MuunStore
{
    /// <summary>The most Muuns a character keeps (a limit of this server, the data has none).</summary>
    public const int Limit = 64;

    private const string CreateSql = """
        CREATE SCHEMA IF NOT EXISTS mu_plugins;
        CREATE TABLE IF NOT EXISTS mu_plugins.muun (
            id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            character_id uuid NOT NULL,
            number smallint NOT NULL,
            level smallint NOT NULL DEFAULT 1,
            expires_at timestamptz NOT NULL,
            slot smallint NOT NULL DEFAULT 0);
        CREATE INDEX IF NOT EXISTS muun_character ON mu_plugins.muun (character_id);
        """;

    private string? _connectionString;

    private Task? _created;

    private S19MuunStore()
    {
    }

    /// <summary>Gets the instance.</summary>
    public static S19MuunStore Instance { get; } = new();

    private string ConnectionString => this._connectionString ??=
        new ConfigFileDatabaseConnectionStringProvider().GetConnectionSetting(typeof(EntityDataContext)).ConnectionString
        ?? throw new InvalidOperationException("OpenMU has no admin connection string.");

    /// <summary>Lists the Muuns of a character.</summary>
    public async ValueTask<List<S19MuunRow>> ListAsync(Guid character)
    {
        await using var command = await this.CommandAsync(
            "SELECT id, number, level, extract(epoch FROM expires_at - now())::int, slot FROM mu_plugins.muun WHERE character_id = @c ORDER BY id").ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        var list = new List<S19MuunRow>();
        await using var reader = await command.ExecuteReaderAsync().ConfigureAwait(false);
        while (await reader.ReadAsync().ConfigureAwait(false))
        {
            list.Add(new S19MuunRow(reader.GetInt32(0), reader.GetInt16(1), (byte)reader.GetInt16(2), reader.GetInt32(3), (byte)reader.GetInt16(4)));
        }

        return list;
    }

    /// <summary>Adds a Muun that lives the given days; false when the character already has <see cref="Limit"/>.</summary>
    public async ValueTask<bool> AddAsync(Guid character, short number, int days)
    {
        await using var command = await this.CommandAsync("""
            INSERT INTO mu_plugins.muun (character_id, number, expires_at)
            SELECT @c, @n, now() + make_interval(days => @d)
            WHERE (SELECT count(*) FROM mu_plugins.muun WHERE character_id = @c) < @limit
            RETURNING id
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("n", number);
        command.Parameters.AddWithValue("d", days);
        command.Parameters.AddWithValue("limit", Limit);
        return await command.ExecuteScalarAsync().ConfigureAwait(false) is not null;
    }

    /// <summary>Puts a Muun of the character in a slot (1 main, 2 sub) and takes the one that was there out; id 0 only empties the slot. False when the Muun is not the character's.</summary>
    public async ValueTask<bool> EquipAsync(Guid character, int id, byte slot)
    {
        await using var command = await this.CommandAsync("""
            WITH freed AS (UPDATE mu_plugins.muun SET slot = 0 WHERE character_id = @c AND slot = @s AND id <> @id RETURNING id),
                 equipped AS (UPDATE mu_plugins.muun SET slot = @s WHERE id = @id AND character_id = @c RETURNING id)
            SELECT count(*) FROM equipped
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("s", (short)slot);
        command.Parameters.AddWithValue("id", id);
        return id == 0 || Convert.ToInt64(await command.ExecuteScalarAsync().ConfigureAwait(false)) > 0;
    }

    /// <summary>
    /// Merges the Muun <paramref name="source"/> (level 1, not equipped, alive) into <paramref name="target"/> (same item, alive, below
    /// <paramref name="maxLevel"/>): the source is deleted and the target gains a level, in one statement. False when nothing changed.
    /// </summary>
    public async ValueTask<bool> MergeAsync(Guid character, int target, int source, short number, int maxLevel)
    {
        await using var command = await this.CommandAsync("""
            WITH gone AS (
                DELETE FROM mu_plugins.muun
                WHERE id = @s AND @t <> @s AND character_id = @c AND number = @n AND level = 1 AND slot = 0 AND expires_at > now()
                  AND EXISTS (SELECT 1 FROM mu_plugins.muun WHERE id = @t AND character_id = @c AND number = @n AND level < @max AND expires_at > now())
                RETURNING id),
            raised AS (UPDATE mu_plugins.muun SET level = level + 1 WHERE id = @t AND EXISTS (SELECT 1 FROM gone) RETURNING id)
            SELECT count(*) FROM raised
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("t", target);
        command.Parameters.AddWithValue("s", source);
        command.Parameters.AddWithValue("n", number);
        command.Parameters.AddWithValue("max", maxLevel);
        return Convert.ToInt64(await command.ExecuteScalarAsync().ConfigureAwait(false)) > 0;
    }

    /// <summary>
    /// Evolves <paramref name="target"/> into the item <paramref name="to"/> and deletes the copies <paramref name="sources"/> (same item, not equipped, alive),
    /// in one statement. False when nothing changed.
    /// </summary>
    public async ValueTask<bool> EvolveAsync(Guid character, int target, int[] sources, short from, short to)
    {
        await using var command = await this.CommandAsync("""
            WITH gone AS (
                DELETE FROM mu_plugins.muun
                WHERE id = ANY(@s) AND id <> @t AND character_id = @c AND number = @n AND slot = 0 AND expires_at > now()
                  AND (SELECT count(*) FROM mu_plugins.muun WHERE id = ANY(@s) AND id <> @t AND character_id = @c AND number = @n AND slot = 0 AND expires_at > now()) = @count
                  AND EXISTS (SELECT 1 FROM mu_plugins.muun WHERE id = @t AND character_id = @c AND number = @n AND expires_at > now())
                RETURNING id),
            evolved AS (UPDATE mu_plugins.muun SET number = @to WHERE id = @t AND EXISTS (SELECT 1 FROM gone) RETURNING id)
            SELECT count(*) FROM evolved
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("t", target);
        command.Parameters.AddWithValue("s", sources);
        command.Parameters.AddWithValue("count", sources.Length);
        command.Parameters.AddWithValue("n", from);
        command.Parameters.AddWithValue("to", to);
        return Convert.ToInt64(await command.ExecuteScalarAsync().ConfigureAwait(false)) > 0;
    }

    /// <summary>
    /// Exchanges <paramref name="count"/> copies of <paramref name="input"/> (not equipped, alive, the lowest levels first) for one new <paramref name="output"/>
    /// that lives <paramref name="days"/> days, in one statement. False when the character lacks the copies or the Muun inventory would overflow.
    /// </summary>
    public async ValueTask<bool> ExchangeAsync(Guid character, short input, int count, short output, int days)
    {
        await using var command = await this.CommandAsync("""
            WITH chosen AS (
                SELECT id FROM mu_plugins.muun
                WHERE character_id = @c AND number = @i AND slot = 0 AND expires_at > now()
                ORDER BY level, id LIMIT @count),
            gone AS (
                DELETE FROM mu_plugins.muun
                WHERE id IN (SELECT id FROM chosen)
                  AND (SELECT count(*) FROM chosen) = @count
                  AND (SELECT count(*) FROM mu_plugins.muun WHERE character_id = @c) - @count < @limit
                RETURNING id),
            added AS (
                INSERT INTO mu_plugins.muun (character_id, number, expires_at)
                SELECT @c, @o, now() + make_interval(days => @d) WHERE (SELECT count(*) FROM gone) = @count
                RETURNING id)
            SELECT count(*) FROM added
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("i", input);
        command.Parameters.AddWithValue("count", count);
        command.Parameters.AddWithValue("o", output);
        command.Parameters.AddWithValue("d", days);
        command.Parameters.AddWithValue("limit", Limit);
        return Convert.ToInt64(await command.ExecuteScalarAsync().ConfigureAwait(false)) > 0;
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

/// <summary>
/// What the equipped Muuns give the character: the option of each (MuunOption.xml) at the Muun's level, when its day, hour and level
/// conditions hold. Options that are not stats (attack skill, elemental, repair, zen) and the ones that count play time do nothing yet.
/// </summary>
public static class S19MuunEffects
{
    private static readonly ConditionalWeakTable<IAttributeSystem, SimpleElement[]> Applied = new();

    private static readonly AttributeDefinition[][] Targets =
    [
        [], // Other
        [Stats.DefenseBase],
        [Stats.CriticalDamageBonus],
        [Stats.ExcellentDamageBonus],
        [Stats.SkillDamageBonus],
        [Stats.MinimumPhysBaseDmg, Stats.MaximumPhysBaseDmg, Stats.MinimumWizBaseDmg, Stats.MaximumWizBaseDmg, Stats.MinimumCurseBaseDmg, Stats.MaximumCurseBaseDmg],
        [Stats.MaximumPhysBaseDmg, Stats.MaximumWizBaseDmg, Stats.MaximumCurseBaseDmg],
    ];

    /// <summary>Sets the Muun bonuses of the player from the Muuns it has equipped, as they are at the given time.</summary>
    public static void Apply(Player player, IEnumerable<S19MuunRow> rows, DateTime now)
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

        var total = new float[Targets.Length];
        var level = (int)attributes[Stats.Level];
        var master = (int)attributes[Stats.MasterLevel];
        foreach (var row in rows.Where(r => r.Slot is 1 or 2 && r.SecondsLeft > 0))
        {
            if (S19MuunCatalog.Muuns.TryGetValue(row.Number, out var muun) && Pick(muun.Option, level, master, now) is var found and >= 0)
            {
                var option = S19MuunCatalog.Options[found];
                total[(int)option.Effect] += option.Values[muun.Evolved ? 5 : Math.Clamp(row.Level, (byte)1, (byte)5) - 1];
            }
        }

        for (var i = 1; i < elements.Length; i++)
        {
            elements[i].Value = total[i];
        }
    }

    /// <summary>The row of <see cref="S19MuunCatalog.Options"/> that applies to the option index now, or -1.</summary>
    private static int Pick(int index, int level, int master, DateTime now)
    {
        var options = S19MuunCatalog.Options;
        var day = 1 << (6 - (int)now.DayOfWeek);
        var candidates = Enumerable.Range(0, options.Length).Where(i =>
        {
            var o = options[i];
            return o.Index == index
                && o.Effect != MuunEffect.Other
                && o.PlayTime == -1
                && (o.Days == -1 || (o.Days & day) != 0)
                && (o.From == -1 || (now.Hour >= o.From && now.Hour < o.To))
                && (o.MinLevel == -1 || level >= o.MinLevel) && (o.MaxLevel == -1 || level <= o.MaxLevel)
                && (o.MinMaster == -1 || master >= o.MinMaster) && (o.MaxMaster == -1 || master <= o.MaxMaster);
        }).ToList();

        // A master level character reads the rows that name master levels; the others, the rest.
        var byMaster = candidates.Where(i => options[i].MinMaster != -1 || options[i].MaxMaster != -1).ToList();
        return master > 0 && byMaster.Count > 0 ? byMaster[0] : candidates.FirstOrDefault(i => options[i].MinMaster == -1 && options[i].MaxMaster == -1, -1);
    }
}

/// <summary>
/// The Muun of the Season 19 for the client module <c>muun</c>. Payloads from the client: <c>0</c> asks for the state;
/// <c>1, slot (1 main, 2 sub), id (4)</c> equips a Muun (id 0 empties the slot); <c>2, inventory slot</c> stores the Muun of
/// the inventory in the Muun inventory. Answers: <c>0, count (2), then per Muun id (4), number (2), level, slot, seconds left (4, signed),
/// then count (1) and per Muun in the inventory its slot and number (2)</c>; <c>1, result</c> of a store: 0 stored, 1 the Muun inventory is full, 2 not a Muun.
/// </summary>
[PlugIn]
[Display(Name = "Season 19 Muun", Description = "The Muun inventory, the main and sub slots and the options of the Muuns of the Season 19 (client module muun).")]
[Guid("5f3a9c21-7d84-4be6-a0c2-18e9d64b7f35")]
public class S19Muun : IModulePacketPlugIn, IPlayerStateChangedPlugIn, IPeriodicTaskPlugIn
{
    private const string ModuleId = "muun";

    /// <summary>The Muuns of the characters that are in the world, as the last read of the store.</summary>
    private static readonly ConcurrentDictionary<Guid, List<S19MuunRow>> Cache = new();

    private static readonly TimeSpan Interval = TimeSpan.FromMinutes(1);

    private DateTime _nextRunUtc = DateTime.UtcNow;

    /// <inheritdoc />
    public string Key => ModuleId;

    /// <inheritdoc />
    public async ValueTask PlayerStateChangedAsync(Player player, State previousState, State currentState)
    {
        if (player.SelectedCharacter is not { } character)
        {
            return;
        }

        if (currentState.IsDisconnectedOrFinished())
        {
            Cache.TryRemove(character.Id, out _);
            return;
        }

        if (currentState == PlayerState.EnteredWorld && previousState == PlayerState.CharacterSelection)
        {
            try
            {
                await RefreshAsync(player, character).ConfigureAwait(false);
            }
            catch (Exception ex)
            {
                player.Logger.LogError(ex, "Muun options could not be set for {Character}", character.Name);
            }
        }
    }

    /// <inheritdoc />
    public async ValueTask ExecuteTaskAsync(GameContext gameContext)
    {
        if (DateTime.UtcNow < this._nextRunUtc)
        {
            return;
        }

        this._nextRunUtc = DateTime.UtcNow + Interval;
        await gameContext.ForEachPlayerAsync(player =>
        {
            if (player.SelectedCharacter is { } character && Cache.TryGetValue(character.Id, out var rows))
            {
                S19MuunEffects.Apply(player, rows, DateTime.Now);
            }

            return Task.CompletedTask;
        }).ConfigureAwait(false);
    }

    /// <inheritdoc />
    public void ForceStart() => this._nextRunUtc = DateTime.UtcNow;

    /// <inheritdoc />
    public async ValueTask HandlePacketAsync(Player player, ReadOnlyMemory<byte> payload)
    {
        if (payload.Length == 0 || player.SelectedCharacter is not { } character || player.PlayerState.CurrentState != PlayerState.EnteredWorld)
        {
            return;
        }

        switch (payload.Span[0])
        {
            case 1 when payload.Length >= 6 && payload.Span[1] is 1 or 2:
                await S19MuunStore.Instance.EquipAsync(character.Id, BitConverter.ToInt32(payload.Span.Slice(2, 4)), payload.Span[1]).ConfigureAwait(false);
                break;
            case 2 when payload.Length >= 2:
                await StoreAsync(player, character, payload.Span[1]).ConfigureAwait(false);
                break;
            case 3 when payload.Length >= 9:
                await MergeAsync(player, character, BitConverter.ToInt32(payload.Span.Slice(1, 4)), BitConverter.ToInt32(payload.Span.Slice(5, 4))).ConfigureAwait(false);
                break;
            case 5 when payload.Length >= 2:
                await ExchangeAsync(player, character, payload.Span[1]).ConfigureAwait(false);
                break;
            case 4 when payload.Length >= 5:
                await EvolveAsync(player, character, BitConverter.ToInt32(payload.Span.Slice(1, 4))).ConfigureAwait(false);
                break;
        }

        await RefreshAsync(player, character).ConfigureAwait(false);
    }

    private static async ValueTask RefreshAsync(Player player, Character character)
    {
        var rows = await S19MuunStore.Instance.ListAsync(character.Id).ConfigureAwait(false);
        Cache[character.Id] = rows;
        S19MuunEffects.Apply(player, rows, DateTime.Now);

        var bytes = new List<byte> { 0, (byte)rows.Count, (byte)(rows.Count >> 8) };
        foreach (var r in rows)
        {
            bytes.AddRange(BitConverter.GetBytes(r.Id));
            bytes.AddRange(BitConverter.GetBytes(r.Number));
            bytes.Add(r.Level);
            bytes.Add(r.Slot);
            bytes.AddRange(BitConverter.GetBytes(r.SecondsLeft));
        }

        var carried = player.Inventory?.Items
            .Where(i => i.Definition is { Group: 15 } d && S19MuunCatalog.Muuns.ContainsKey((short)d.Number))
            .Take(255).ToList() ?? [];
        bytes.Add((byte)carried.Count);
        foreach (var item in carried)
        {
            bytes.Add(item.ItemSlot);
            bytes.AddRange(BitConverter.GetBytes((short)item.Definition!.Number));
        }

        var payload = bytes.ToArray();
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, payload)).ConfigureAwait(false);
    }

    private static async ValueTask StoreAsync(Player player, Character character, byte slot)
    {
        byte result = 2;
        if (player.Inventory?.GetItem(slot) is { Definition: { Group: 15 } definition } item
            && S19MuunCatalog.Muuns.TryGetValue((short)definition.Number, out var muun))
        {
            if (await S19MuunStore.Instance.AddAsync(character.Id, (short)definition.Number, muun.Days).ConfigureAwait(false))
            {
                await player.DestroyInventoryItemAsync(item).ConfigureAwait(false);
                result = 0;
            }
            else
            {
                result = 1;
            }
        }

        byte[] reply = [1, result];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }

    /// <summary>Level up: a level 1 copy of the same Muun is spent to raise the target one level, always (100 %), up to its rank plus one.</summary>
    private static async ValueTask MergeAsync(Player player, Character character, int target, int source)
    {
        byte result = 1;
        var rows = await S19MuunStore.Instance.ListAsync(character.Id).ConfigureAwait(false);
        var to = rows.FirstOrDefault(r => r.Id == target);
        var from = rows.FirstOrDefault(r => r.Id == source);
        if (to.Id != 0 && from.Id != 0 && to.Id != from.Id && to.Number == from.Number
            && S19MuunCatalog.Muuns.TryGetValue(to.Number, out var muun) && !muun.Evolved && from.Level == 1 && from.Slot == 0)
        {
            var max = muun.Rank + 1;
            result = to.Level >= max
                ? (byte)2
                : await S19MuunStore.Instance.MergeAsync(character.Id, target, source, to.Number, max).ConfigureAwait(false) ? (byte)0 : (byte)1;
        }

        byte[] reply = [2, result];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }

    /// <summary>
    /// Evolution (provisional, the files only give the energies): copies of the same Muun, not equipped, give their energy (<see cref="S19MuunEnergy"/>)
    /// until it reaches the evolution energy of the rank, the biggest first; an Evolution Stone (15/486, 15/489 Tempest) is spent and the Muun
    /// becomes its evolved item, always (100 %), keeping its level.
    /// </summary>
    private static async ValueTask EvolveAsync(Player player, Character character, int target)
    {
        byte result = 1;
        var rows = await S19MuunStore.Instance.ListAsync(character.Id).ConfigureAwait(false);
        var to = rows.FirstOrDefault(r => r.Id == target);
        var stone = player.Inventory?.Items.FirstOrDefault(i => i.Definition is { Group: 15 } d && (d.Number == 486 || d.Number == 489));
        if (to.Id != 0 && to.SecondsLeft > 0 && S19MuunCatalog.Muuns.TryGetValue(to.Number, out var muun) && !muun.Evolved && muun.EvolvesTo >= 0
            && S19MuunEnergy.Table.TryGetValue(muun.Rank, out var energy))
        {
            var copies = rows.Where(r => r.Id != to.Id && r.Number == to.Number && r.Slot == 0 && r.SecondsLeft > 0)
                .OrderByDescending(r => S19MuunEnergy.Of(muun.Rank, r.Level)).ToList();
            var chosen = new List<int>();
            var total = 0;
            foreach (var copy in copies.TakeWhile(_ => total < energy.Evolution))
            {
                total += S19MuunEnergy.Of(muun.Rank, copy.Level);
                chosen.Add(copy.Id);
            }

            if (stone is null)
            {
                result = 2;
            }
            else if (total < energy.Evolution)
            {
                result = 3;
            }
            else if (await S19MuunStore.Instance.EvolveAsync(character.Id, to.Id, chosen.ToArray(), to.Number, muun.EvolvesTo).ConfigureAwait(false))
            {
                await player.DestroyInventoryItemAsync(stone).ConfigureAwait(false);
                result = 0;
            }
        }

        byte[] reply = [3, result];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }

    /// <summary>
    /// Monica's exchange (MuunExchange.xml and the bags Muun_Exchange 1 to 6, where the Muun that comes out is written in the socket rates of the bag item):
    /// a few copies of a Muun for another one. Provisional: it is a button of the Muun window, because Monica (Elbeland 24, 229) is not placed yet.
    /// </summary>
    private static async ValueTask ExchangeAsync(Player player, Character character, int id)
    {
        byte result = 1;
        if (id >= 0 && id < S19MuunExchange.All.Length)
        {
            var (input, count, output) = S19MuunExchange.All[id];
            var days = S19MuunCatalog.Muuns.TryGetValue(output, out var muun) ? muun.Days : 30;
            result = await S19MuunStore.Instance.ExchangeAsync(character.Id, input, count, output, days).ConfigureAwait(false) ? (byte)0 : (byte)1;
        }

        byte[] reply = [4, result];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }
}

/// <summary>Monica's exchanges, by their id in MuunExchange.xml: the Muun given, how many, and the Muun received.</summary>
internal static class S19MuunExchange
{
    /// <summary>The exchanges.</summary>
    public static readonly (short Input, int Count, short Output)[] All =
    [
        (383, 2, 411), // Present -> Rose Spirit
        (385, 2, 413), // Rocking Horse -> Freesia Spirit
        (227, 3, 409), // Hydra -> Treat
        (375, 2, 326), // Repen -> Muty (Evolved)
        (377, 2, 328), // Pon -> Mantis (Evolved)
        (379, 2, 330), // Griffs -> Scolpi (Evolved)
    ];
}

/// <summary>The energy of the Muuns (MuunEnergy.xml): per rank the energy a copy gives by level (1 to 5) and the energy that evolves the Muun.</summary>
internal static class S19MuunEnergy
{
    /// <summary>Energy by rank: levels 1 to 5 and evolution.</summary>
    public static readonly Dictionary<int, (int[] Levels, int Evolution)> Table = new()
    {
        [1] = ([3, 6, 0, 0, 0], 8),
        [2] = ([6, 12, 18, 0, 0], 24),
        [3] = ([9, 18, 27, 36, 0], 48),
        [4] = ([12, 24, 36, 48, 60], 80),
    };

    /// <summary>Gets the energy a copy of the rank and level gives.</summary>
    public static int Of(int rank, int level) => Table.TryGetValue(rank, out var e) && level >= 1 && level <= 5 ? e.Levels[level - 1] : 0;
}
