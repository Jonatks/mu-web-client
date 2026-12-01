// <copyright file="S19Earring.cs" company="MUnique">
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

/// <summary>One earring kept in the earring box of a character: its row, the item number (group 12), the level (+0 to +15), the slot it is worn in (0 none, 1 left, 2 right) and the options it has (positions 0 to 4 of its five).</summary>
/// <param name="Id">The row.</param>
/// <param name="Number">The item number.</param>
/// <param name="Level">The level, 0 to 15.</param>
/// <param name="Slot">0 not worn, 1 left, 2 right.</param>
/// <param name="Picked">The positions (0 to 4) of the options it rolled.</param>
public readonly record struct S19EarringRow(int Id, short Number, byte Level, byte Slot, byte[] Picked);

/// <summary>
/// The earrings of each character, in <c>mu_plugins.earring</c>. The options an earring rolls and its level are not part of an OpenMU
/// item, so a stored earring keeps them in its row. Every change is one statement.
/// </summary>
public sealed class S19EarringStore
{
    /// <summary>The most earrings a character keeps (a limit of this server, the data has none).</summary>
    public const int Limit = 32;

    private const string CreateSql = """
        CREATE SCHEMA IF NOT EXISTS mu_plugins;
        CREATE TABLE IF NOT EXISTS mu_plugins.earring (
            id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            character_id uuid NOT NULL,
            number smallint NOT NULL,
            level smallint NOT NULL DEFAULT 0,
            picked smallint[] NOT NULL,
            slot smallint NOT NULL DEFAULT 0);
        CREATE INDEX IF NOT EXISTS earring_character ON mu_plugins.earring (character_id);
        """;

    private string? _connectionString;

    private Task? _created;

    private S19EarringStore()
    {
    }

    /// <summary>Gets the instance.</summary>
    public static S19EarringStore Instance { get; } = new();

    private string ConnectionString => this._connectionString ??=
        new ConfigFileDatabaseConnectionStringProvider().GetConnectionSetting(typeof(EntityDataContext)).ConnectionString
        ?? throw new InvalidOperationException("OpenMU has no admin connection string.");

    /// <summary>Lists the earrings of a character.</summary>
    public async ValueTask<List<S19EarringRow>> ListAsync(Guid character)
    {
        await using var command = await this.CommandAsync("SELECT id, number, level, slot, picked FROM mu_plugins.earring WHERE character_id = @c ORDER BY id").ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        var list = new List<S19EarringRow>();
        await using var reader = await command.ExecuteReaderAsync().ConfigureAwait(false);
        while (await reader.ReadAsync().ConfigureAwait(false))
        {
            list.Add(new S19EarringRow(reader.GetInt32(0), reader.GetInt16(1), (byte)reader.GetInt16(2), (byte)reader.GetInt16(3), reader.GetFieldValue<short[]>(4).Select(p => (byte)p).ToArray()));
        }

        return list;
    }

    /// <summary>Adds an earring; false when the character already has <see cref="Limit"/>.</summary>
    public async ValueTask<bool> AddAsync(Guid character, short number, byte level, byte[] picked)
    {
        await using var command = await this.CommandAsync("""
            INSERT INTO mu_plugins.earring (character_id, number, level, picked)
            SELECT @c, @n, @l, @p
            WHERE (SELECT count(*) FROM mu_plugins.earring WHERE character_id = @c) < @limit
            RETURNING id
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("n", number);
        command.Parameters.AddWithValue("l", (short)level);
        command.Parameters.AddWithValue("p", picked.Select(p => (short)p).ToArray());
        command.Parameters.AddWithValue("limit", Limit);
        return await command.ExecuteScalarAsync().ConfigureAwait(false) is not null;
    }

    /// <summary>Wears an earring of the character in a slot (1 left, 2 right) and takes off the one that was there; id 0 only empties the slot. False when the earring is not the character's.</summary>
    public async ValueTask<bool> EquipAsync(Guid character, int id, byte slot)
    {
        await using var command = await this.CommandAsync("""
            WITH freed AS (UPDATE mu_plugins.earring SET slot = 0 WHERE character_id = @c AND slot = @s AND id <> @id RETURNING id),
                 worn AS (UPDATE mu_plugins.earring SET slot = @s WHERE id = @id AND character_id = @c RETURNING id)
            SELECT count(*) FROM worn
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("s", (short)slot);
        command.Parameters.AddWithValue("id", id);
        return id == 0 || Convert.ToInt64(await command.ExecuteScalarAsync().ConfigureAwait(false)) > 0;
    }

    /// <summary>Turns an earring into another number (the combination), with the options it now has; at +0 it keeps its slot. False when it is not the character's or its level changed.</summary>
    public async ValueTask<bool> CombineAsync(Guid character, int id, byte level, short number, byte[] picked)
    {
        await using var command = await this.CommandAsync("UPDATE mu_plugins.earring SET number = @n, level = 0, picked = @p WHERE id = @id AND character_id = @c AND level = @l RETURNING id").ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("l", (short)level);
        command.Parameters.AddWithValue("n", number);
        command.Parameters.AddWithValue("p", picked.Select(p => (short)p).ToArray());
        return await command.ExecuteScalarAsync().ConfigureAwait(false) is not null;
    }

    /// <summary>Sets an earring back to +0 (a failed combination).</summary>
    public async ValueTask ResetAsync(Guid character, int id)
    {
        await using var command = await this.CommandAsync("UPDATE mu_plugins.earring SET level = 0 WHERE id = @id AND character_id = @c").ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("id", id);
        await command.ExecuteNonQueryAsync().ConfigureAwait(false);
    }

    /// <summary>Raises the level of an earring by one when it still has the given level.</summary>
    public async ValueTask<bool> RaiseAsync(Guid character, int id, byte from)
    {
        await using var command = await this.CommandAsync("UPDATE mu_plugins.earring SET level = level + 1 WHERE id = @id AND character_id = @c AND level = @l RETURNING id").ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("l", (short)from);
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

/// <summary>
/// What the earrings worn give the character: the base attack of each, its rolled options (values from ItemEarringOption.xml, the mastery
/// ones from the FormulaData.xml formulas of its level) and, with both sides of the same tier, the set bonus. The options that are not
/// stats of OpenMU (the mastery set damage) do nothing yet.
/// </summary>
public static class S19EarringEffects
{
    private static readonly ConditionalWeakTable<IAttributeSystem, SimpleElement[]> Applied = new();

    /// <summary>The stats each effect adds to.</summary>
    private static readonly AttributeDefinition[][] Targets =
    [
        [Stats.BaseStrength],
        [Stats.BaseAgility],
        [Stats.BaseEnergy],
        [Stats.BaseVitality],
        [Stats.BaseLeadership],
        [Stats.MinimumPhysBaseDmg, Stats.MinimumWizBaseDmg, Stats.MinimumCurseBaseDmg],
        [Stats.MaximumPhysBaseDmg, Stats.MaximumWizBaseDmg, Stats.MaximumCurseBaseDmg],
        [Stats.AttackSpeed],
        [Stats.MaximumHealth],
        [Stats.MaximumMana],
        [Stats.AbilityRecoveryAbsolute],
        [Stats.CriticalDamageChance],
        [Stats.CriticalDamageBonus],
        [Stats.ExcellentDamageChance],
        [Stats.ExcellentDamageBonus],
        [Stats.SkillDamageBonus],
        [Stats.DefenseIgnoreChance],
    ];

    /// <summary>The effects (index of <see cref="Targets"/>) of each option id of ItemEarringOption.xml; the chance options count percent.</summary>
    private static readonly Dictionary<int, int[]> Effects = new()
    {
        [0] = [0], [1] = [1], [2] = [2], [3] = [3], [4] = [4], [5] = [5], [6] = [6], [9] = [7], [11] = [8], [12] = [9], [14] = [10],
        [15] = [11], [16] = [12], [17] = [13], [18] = [14], [19] = [15], [21] = [16], [23] = [5, 6], [24] = [0, 1, 2, 3, 4],
        [28] = [5, 6], [29] = [14], [30] = [12],
    };

    private static readonly HashSet<int> Percent = [11, 13, 16];

    /// <summary>The value of an option of an earring tier at an earring level, as the data gives it; 0 when it has none.</summary>
    public static int Value(int option, int kind, int tier, int level)
    {
        if (option is >= 28 and <= 31)
        {
            var id = S19EarringCatalog.Mastery[tier][option == 28 ? 0 : option == 31 ? 2 : 1];
            if (id < 0)
            {
                return 0;
            }

            var (mul, add, div) = S19EarringCatalog.Formulas[id];
            return (int)(((level * mul) + add) / div);
        }

        return kind is >= 0 and < 9 && tier is >= 1 and <= 7 ? S19EarringCatalog.Values[kind][tier] : 0;
    }

    /// <summary>The options an earring has: option id and value, in the order of its five.</summary>
    public static IEnumerable<(int Option, int Value)> OptionsOf(S19EarringRow row)
    {
        if (!S19EarringCatalog.Earrings.TryGetValue(row.Number, out var info))
        {
            yield break;
        }

        foreach (var position in row.Picked.Where(p => p < info.Options.Length))
        {
            yield return (info.Options[position], Value(info.Options[position], info.Kinds[position], info.Tier, row.Level));
        }
    }

    /// <summary>The set bonus of the earrings worn: option id and value, empty unless both sides are worn and of the same tier.</summary>
    public static IEnumerable<(int Option, int Value)> SetOf(IReadOnlyList<S19EarringRow> worn)
    {
        var left = worn.FirstOrDefault(r => r.Slot == 1);
        var right = worn.FirstOrDefault(r => r.Slot == 2);
        if (left.Id == 0 || right.Id == 0
            || !S19EarringCatalog.Earrings.TryGetValue(left.Number, out var l) || !S19EarringCatalog.Earrings.TryGetValue(right.Number, out var r) || l.Tier != r.Tier)
        {
            yield break;
        }

        foreach (var (option, kind) in S19EarringCatalog.SetBonus[l.Tier].Where(b => b.Option >= 0))
        {
            yield return (option, Value(option, kind, l.Tier, 0));
        }
    }

    /// <summary>Sets the bonuses of the player from the earrings it wears.</summary>
    public static void Apply(Player player, IEnumerable<S19EarringRow> rows)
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
        var level = (int)attributes[Stats.Level] + (int)attributes[Stats.MasterLevel];
        var worn = rows.Where(r => r.Slot is 1 or 2 && S19EarringCatalog.Earrings.TryGetValue(r.Number, out var i) && i.Side == r.Slot && level >= i.ReqLevel).ToList();
        foreach (var row in worn)
        {
            var info = S19EarringCatalog.Earrings[row.Number];
            total[5] += info.Min;
            total[6] += info.Max;
            foreach (var (option, value) in OptionsOf(row))
            {
                Add(total, option, value);
            }
        }

        foreach (var (option, value) in SetOf(worn))
        {
            Add(total, option, value);
        }

        for (var i = 0; i < elements.Length; i++)
        {
            elements[i].Value = total[i];
        }
    }

    private static void Add(float[] total, int option, int value)
    {
        if (!Effects.TryGetValue(option, out var effects))
        {
            return;
        }

        foreach (var effect in effects)
        {
            total[effect] += Percent.Contains(effect) ? value / 100f : value;
        }
    }
}

/// <summary>
/// The earrings of the Season 19 for the client module <c>earring</c>. Payloads from the client: <c>0</c> asks for the state;
/// <c>1, side (1 left, 2 right), id (4)</c> wears an earring (id 0 takes the one of that side off); <c>2, inventory slot</c> stores the
/// earring of the inventory in the earring box; <c>3, id (4)</c> raises an earring one level; <c>4, id (4)</c> combines an earring of +11 or more into the next tier. Answers: <c>0, count (2), then per earring
/// id (4), number (2), level, slot, option count and per option its id and value (2); then the set bonus count and per entry its id and
/// value (2); then the Lapidary Stones carried (2), then the count (1) and per earring in the inventory its slot, number (2) and level</c>;
/// <c>1, result</c> of a store: 0 stored, 1 the box is full, 2 not an earring; <c>2, result</c> of wearing: 0 worn, 1 level too low, 2 wrong side or
/// not the character's; <c>3, result, level</c> of a raise: 0 raised, 1 failed (the stones and zen are gone), 2 not enough stones, 3 not enough zen,
/// 4 already +15, 5 not the character's;
/// <c>4, result, number (2)</c> of a combination: 0 combined (the new number), 1 failed (the earring is +0 and the mold and jewels are gone), 2 level under +11,
/// 3 materials missing, 4 last tier, 5 not the character's.
/// </summary>
[PlugIn]
[Display(Name = "Season 19 Earrings", Description = "The earring box, the left and right earrings, their options and their upgrade of the Season 19 (client module earring).")]
[Guid("a8c41d57-2e93-4f06-b715-6d0e3a92c4f8")]
public class S19Earring : IModulePacketPlugIn, IPlayerStateChangedPlugIn
{
    private const string ModuleId = "earring";

    private const short StoneNumber = 510;

    private static readonly ConcurrentDictionary<Guid, List<S19EarringRow>> Cache = new();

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
                player.Logger.LogError(ex, "Earring options could not be set for {Character}", character.Name);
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
            case 1 when payload.Length >= 6 && payload.Span[1] is 1 or 2:
                await WearAsync(player, character, payload.Span[1], BitConverter.ToInt32(payload.Span.Slice(2, 4))).ConfigureAwait(false);
                break;
            case 2 when payload.Length >= 2:
                await StoreAsync(player, character, payload.Span[1]).ConfigureAwait(false);
                break;
            case 3 when payload.Length >= 5:
                await RaiseAsync(player, character, BitConverter.ToInt32(payload.Span.Slice(1, 4))).ConfigureAwait(false);
                break;
            case 4 when payload.Length >= 5:
                await CombineAsync(player, character, BitConverter.ToInt32(payload.Span.Slice(1, 4))).ConfigureAwait(false);
                break;
        }

        await RefreshAsync(player, character).ConfigureAwait(false);
    }

    private static int Stones(Player player)
        => player.Inventory?.Items.Where(i => i.Definition is { Group: 13 } d && d.Number == StoneNumber).Sum(i => (int)i.Durability) ?? 0;

    private static async ValueTask RefreshAsync(Player player, Character character)
    {
        var rows = await S19EarringStore.Instance.ListAsync(character.Id).ConfigureAwait(false);
        Cache[character.Id] = rows;
        S19EarringEffects.Apply(player, rows);

        var bytes = new List<byte> { 0, (byte)rows.Count, (byte)(rows.Count >> 8) };
        foreach (var r in rows)
        {
            bytes.AddRange(BitConverter.GetBytes(r.Id));
            bytes.AddRange(BitConverter.GetBytes(r.Number));
            bytes.Add(r.Level);
            bytes.Add(r.Slot);
            var options = S19EarringEffects.OptionsOf(r).ToList();
            bytes.Add((byte)options.Count);
            foreach (var (option, value) in options)
            {
                bytes.Add((byte)option);
                bytes.AddRange(BitConverter.GetBytes((short)value));
            }
        }

        var set = S19EarringEffects.SetOf(rows.Where(r => r.Slot is 1 or 2).ToList()).ToList();
        bytes.Add((byte)set.Count);
        foreach (var (option, value) in set)
        {
            bytes.Add((byte)option);
            bytes.AddRange(BitConverter.GetBytes((short)value));
        }

        bytes.AddRange(BitConverter.GetBytes((short)Math.Min(Stones(player), short.MaxValue)));
        var carried = player.Inventory?.Items
            .Where(i => i.Definition is { Group: 12 } d && S19EarringCatalog.Earrings.ContainsKey((short)d.Number))
            .Take(255).ToList() ?? [];
        bytes.Add((byte)carried.Count);
        foreach (var item in carried)
        {
            bytes.Add(item.ItemSlot);
            bytes.AddRange(BitConverter.GetBytes((short)item.Definition!.Number));
            bytes.Add((byte)Math.Clamp((int)item.Level, 0, 15));
        }

        var payload = bytes.ToArray();
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, payload)).ConfigureAwait(false);
    }

    /// <summary>Rolls the options of an earring: it has one, a second with the chance of the second, a third with the chance of the third, taken from its five.</summary>
    private static byte[] Roll(S19EarringInfo info)
    {
        var count = 1;
        while (count < info.Rates.Length && Random.Shared.Next(100) < info.Rates[count])
        {
            count++;
        }

        return [.. Enumerable.Range(0, info.Options.Length).OrderBy(_ => Random.Shared.Next()).Take(count).Order().Select(i => (byte)i)];
    }

    private static async ValueTask StoreAsync(Player player, Character character, byte slot)
    {
        byte result = 2;
        if (player.Inventory?.GetItem(slot) is { Definition: { Group: 12 } definition } item
            && S19EarringCatalog.Earrings.TryGetValue((short)definition.Number, out var info))
        {
            if (await S19EarringStore.Instance.AddAsync(character.Id, (short)definition.Number, (byte)Math.Clamp((int)item.Level, 0, 15), Roll(info)).ConfigureAwait(false))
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

    private static async ValueTask WearAsync(Player player, Character character, byte side, int id)
    {
        byte result = 2;
        if (id == 0)
        {
            result = await S19EarringStore.Instance.EquipAsync(character.Id, 0, side).ConfigureAwait(false) ? (byte)0 : (byte)2;
        }
        else if ((await S19EarringStore.Instance.ListAsync(character.Id).ConfigureAwait(false)).FirstOrDefault(r => r.Id == id) is { Id: > 0 } row
            && S19EarringCatalog.Earrings.TryGetValue(row.Number, out var info) && info.Side == side)
        {
            var level = (int)(player.Attributes?[Stats.Level] ?? 0) + (int)(player.Attributes?[Stats.MasterLevel] ?? 0);
            if (level < info.ReqLevel)
            {
                result = 1;
            }
            else if (await S19EarringStore.Instance.EquipAsync(character.Id, id, side).ConfigureAwait(false))
            {
                result = 0;
            }
        }

        byte[] reply = [2, result];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }

    private static async ValueTask RaiseAsync(Player player, Character character, int id)
    {
        byte result = 5;
        byte level = 0;
        if ((await S19EarringStore.Instance.ListAsync(character.Id).ConfigureAwait(false)).FirstOrDefault(r => r.Id == id) is { Id: > 0 } row)
        {
            level = row.Level;
            if (row.Level >= S19EarringCatalog.Upgrades.Length)
            {
                result = 4;
            }
            else
            {
                var (rate, stones, zen) = S19EarringCatalog.Upgrades[row.Level];
                if (Stones(player) < stones)
                {
                    result = 2;
                }
                else if (!player.TryRemoveMoney(zen))
                {
                    result = 3;
                }
                else
                {
                    await TakeStonesAsync(player, stones).ConfigureAwait(false);
                    if (Random.Shared.Next(1_000_000) < rate && await S19EarringStore.Instance.RaiseAsync(character.Id, id, row.Level).ConfigureAwait(false))
                    {
                        result = 0;
                        level++;
                    }
                    else
                    {
                        result = 1;
                    }
                }
            }
        }

        byte[] reply = [3, result, level];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }

    internal static int Count(Player player, byte group, short number)
        => player.Inventory?.Items.Where(i => i.Definition is { } d && d.Group == group && d.Number == number).Sum(i => Math.Max(1, (int)i.Durability)) ?? 0;

    /// <summary>Takes <paramref name="amount"/> of an item (a stack counts its durability) from the inventory.</summary>
    internal static async ValueTask TakeAsync(Player player, byte group, short number, int amount)
    {
        foreach (var stack in player.Inventory!.Items.Where(i => i.Definition is { } d && d.Group == group && d.Number == number).ToList())
        {
            if (amount <= 0)
            {
                break;
            }

            var has = Math.Max(1, (int)stack.Durability);
            if (has > amount)
            {
                stack.Durability -= amount;
                var changed = stack;
                await player.InvokeViewPlugInAsync<IItemDurabilityChangedPlugIn>(v => v.ItemDurabilityChangedAsync(changed, true)).ConfigureAwait(false);
                amount = 0;
            }
            else
            {
                amount -= has;
                await player.DestroyInventoryItemAsync(stack).ConfigureAwait(false);
            }
        }
    }

    private static async ValueTask CombineAsync(Player player, Character character, int id)
    {
        byte result = 5;
        short number = 0;
        if ((await S19EarringStore.Instance.ListAsync(character.Id).ConfigureAwait(false)).FirstOrDefault(r => r.Id == id) is { Id: > 0 } row)
        {
            number = row.Number;
            var rate = S19EarringCatalog.ComboRate[Math.Min((int)row.Level, 15)];
            if (!S19EarringCatalog.Combos.TryGetValue(row.Number, out var combo))
            {
                result = 4;
            }
            else if (rate == 0)
            {
                result = 2;
            }
            else if (Count(player, combo.MoldGroup, combo.MoldNumber) < 1 || S19EarringCatalog.ComboJewels.Any(j => Count(player, j.Group, j.Number) < j.Count))
            {
                result = 3;
            }
            else
            {
                await TakeAsync(player, combo.MoldGroup, combo.MoldNumber, 1).ConfigureAwait(false);
                foreach (var (group, jewel, count) in S19EarringCatalog.ComboJewels)
                {
                    await TakeAsync(player, group, jewel, count).ConfigureAwait(false);
                }

                var next = S19EarringCatalog.Earrings[combo.Next];
                if (Random.Shared.Next(100) < rate && await S19EarringStore.Instance.CombineAsync(character.Id, id, row.Level, combo.Next, RollCombined(next, row)).ConfigureAwait(false))
                {
                    result = 0;
                    number = combo.Next;
                }
                else
                {
                    await S19EarringStore.Instance.ResetAsync(character.Id, id).ConfigureAwait(false);
                    result = 1;
                }
            }
        }

        byte[] reply = [4, result, (byte)number, (byte)(number >> 8)];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }

    /// <summary>The options of a combined earring: with 3 or more on the source it gets 2 to 3, otherwise as many as the source had (the data says "2-5 at random" up to the cap of the mix).</summary>
    private static byte[] RollCombined(S19EarringInfo next, S19EarringRow source)
    {
        var count = source.Picked.Length >= 3 ? Random.Shared.Next(2, S19EarringCatalog.ComboMaxOptions + 1) : Math.Max(1, source.Picked.Length);
        return [.. Enumerable.Range(0, next.Options.Length).OrderBy(_ => Random.Shared.Next()).Take(count).Order().Select(i => (byte)i)];
    }

    private static async ValueTask TakeStonesAsync(Player player, int amount)
    {
        foreach (var stack in player.Inventory!.Items.Where(i => i.Definition is { Group: 13 } d && d.Number == StoneNumber).ToList())
        {
            if (amount <= 0)
            {
                break;
            }

            if (stack.Durability > amount)
            {
                stack.Durability -= amount;
                var changed = stack;
                await player.InvokeViewPlugInAsync<IItemDurabilityChangedPlugIn>(v => v.ItemDurabilityChangedAsync(changed, true)).ConfigureAwait(false);
                amount = 0;
            }
            else
            {
                amount -= (int)stack.Durability;
                await player.DestroyInventoryItemAsync(stack).ConfigureAwait(false);
            }
        }
    }
}
