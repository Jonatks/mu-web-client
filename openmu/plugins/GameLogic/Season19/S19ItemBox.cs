// <copyright file="S19ItemBox.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Season19;

using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.Persistence.EntityFramework;
using Npgsql;

/// <summary>One item of a box (a row of <c>mu_plugins.s19_bag_item</c>).</summary>
public sealed record S19BagItem(int Group, short ItemGroup, short ItemNumber, int MinLevel, int MaxLevel, int Durability, int SkillRate, int LuckRate,
    int OptionMin, int OptionMax, int ExcellentMin, int ExcellentMax, int[] Sockets, int Rate);

/// <summary>One box (a row of <c>mu_plugins.s19_bag</c>) with its items.</summary>
public sealed record S19Bag(string Name, int ZenRate, int ZenMin, int ZenMax, int DropMin, int DropMax, int RuudRate, int RuudMin, int RuudMax, IReadOnlyList<S19BagItem> Items);

/// <summary>The Season 19 boxes, read once from <c>mu_plugins.s19_bag</c> and <c>s19_bag_item</c> (written by mu-web ops/faseS/gen_bags.py).</summary>
public sealed class S19BagTables
{
    private Task<Dictionary<(int Group, int Number, int Level), S19Bag>>? _load;

    /// <summary>Gets the instance.</summary>
    public static S19BagTables Instance { get; } = new();

    /// <summary>Gets the bag of a box: the one of its level, or the one for any level (-1).</summary>
    public async ValueTask<S19Bag?> GetAsync(int group, int number, int level)
    {
        var all = await (this._load ??= this.LoadAsync()).ConfigureAwait(false);
        return all.TryGetValue((group, number, level), out var bag) || all.TryGetValue((group, number, -1), out bag) ? bag : null;
    }

    private async Task<Dictionary<(int Group, int Number, int Level), S19Bag>> LoadAsync()
    {
        try
        {
            var connection = new ConfigFileDatabaseConnectionStringProvider().GetConnectionSetting(typeof(EntityDataContext)).ConnectionString
                ?? throw new InvalidOperationException("OpenMU has no admin connection string.");
            await using var db = new NpgsqlConnection(connection);
            await db.OpenAsync().ConfigureAwait(false);

            var items = new Dictionary<(int, int, int), List<S19BagItem>>();
            await using (var command = new NpgsqlCommand("SELECT box_group, box_number, box_level, grp, item_group, item_number, min_level, max_level, dur, skill_rate, luck_rate, opt_min, opt_max, exl_min, exl_max, sockets, rate FROM mu_plugins.s19_bag_item", db))
            await using (var reader = await command.ExecuteReaderAsync().ConfigureAwait(false))
            {
                while (await reader.ReadAsync().ConfigureAwait(false))
                {
                    var key = (reader.GetInt32(0), reader.GetInt32(1), reader.GetInt32(2));
                    if (!items.TryGetValue(key, out var list))
                    {
                        items[key] = list = [];
                    }

                    list.Add(new S19BagItem(reader.GetInt32(3), (short)reader.GetInt32(4), (short)reader.GetInt32(5), reader.GetInt32(6), reader.GetInt32(7), reader.GetInt32(8),
                        reader.GetInt32(9), reader.GetInt32(10), reader.GetInt32(11), reader.GetInt32(12), reader.GetInt32(13), reader.GetInt32(14), reader.GetFieldValue<int[]>(15), reader.GetInt32(16)));
                }
            }

            var bags = new Dictionary<(int Group, int Number, int Level), S19Bag>();
            await using var bagCommand = new NpgsqlCommand("SELECT box_group, box_number, box_level, name, zen_rate, zen_min, zen_max, drop_min, drop_max, ruud_rate, ruud_min, ruud_max FROM mu_plugins.s19_bag", db);
            await using var bagReader = await bagCommand.ExecuteReaderAsync().ConfigureAwait(false);
            while (await bagReader.ReadAsync().ConfigureAwait(false))
            {
                var key = (bagReader.GetInt32(0), bagReader.GetInt32(1), bagReader.GetInt32(2));
                bags[key] = new S19Bag(bagReader.GetString(3), bagReader.GetInt32(4), bagReader.GetInt32(5), bagReader.GetInt32(6), bagReader.GetInt32(7), bagReader.GetInt32(8),
                    bagReader.GetInt32(9), bagReader.GetInt32(10), bagReader.GetInt32(11), items.GetValueOrDefault(key) ?? []);
            }

            return bags;
        }
        catch (PostgresException ex) when (ex.SqlState == PostgresErrorCodes.UndefinedTable)
        {
            return new();
        }
        catch
        {
            this._load = null;
            throw;
        }
    }
}

/// <summary>
/// A box of the Season 19 (Data/Item/ItemBag): using it takes it and gives what its bag says. Per group of the bag, the box draws
/// DropMin to DropMax times one item by its <c>Rate</c> against the sum of the group, and the zen and the Ruud by their own chance out of
/// 10000. Level, skill, luck, option, excellent options and sockets come from the item row; the ancient sets and the items with a
/// period are not given yet (provisional: the data does not say how the groups and rates combine). What does not fit the inventory
/// falls on the floor.
/// </summary>
public abstract class S19ItemBoxConsumeHandler : BaseConsumeHandlerPlugIn
{
    private const int Basis = 10000;

    /// <inheritdoc />
    public override async ValueTask<bool> ConsumeItemAsync(Player player, Item item, Item? targetItem, FruitUsage fruitUsage)
    {
        if (!this.CheckPreconditions(player, item) || item.Definition is not { } definition || player.SelectedCharacter is not { } character)
        {
            return false;
        }

        try
        {
            if (await S19BagTables.Instance.GetAsync(definition.Group, definition.Number, item.Level).ConfigureAwait(false) is not { } bag)
            {
                return false;
            }

            var given = this.Roll(player, bag);
            await this.ConsumeSourceItemAsync(player, item).ConfigureAwait(false);
            foreach (var created in given)
            {
                await GiveAsync(player, created).ConfigureAwait(false);
            }

            if (bag.ZenRate > 0 && Rand.NextInt(0, Basis) < bag.ZenRate)
            {
                player.TryAddMoney(Rand.NextInt(bag.ZenMin, bag.ZenMax + 1));
            }

            if (bag.RuudRate > 0 && Rand.NextInt(0, Basis) < bag.RuudRate)
            {
                var amount = Rand.NextInt(bag.RuudMin, bag.RuudMax + 1);
                await S19Ruud.TellAsync(player, await S19RuudStore.Instance.AddAsync(character.Id, amount).ConfigureAwait(false)).ConfigureAwait(false);
                await S19Ruud.SayAsync(player, $"You received {amount} Ruud.").ConfigureAwait(false);
            }

            return true;
        }
        catch (Exception ex)
        {
            player.Logger.LogError(ex, "Box {Group}/{Number} could not be opened.", definition.Group, definition.Number);
            return false;
        }
    }

    internal static async ValueTask GiveAsync(Player player, Item created)
    {
        if (player.Inventory is { } inventory && inventory.CheckInvSpace(created) is { } slot
            && await inventory.AddItemAsync(slot, created).ConfigureAwait(false) && inventory.GetItem(slot) is { } added)
        {
            await player.InvokeViewPlugInAsync<IItemAppearPlugIn>(v => v.ItemAppearAsync(added)).ConfigureAwait(false);
        }
        else if (player.CurrentMap is { } map)
        {
            await map.AddAsync(new DroppedItem(created, player.Position, map, player)).ConfigureAwait(false);
        }
    }

    private static Item Create(ItemDefinition definition, S19BagItem row)
    {
        var item = new TemporaryItem { Definition = definition };
        item.Level = (byte)Math.Min(Rand.NextInt(row.MinLevel, row.MaxLevel + 1), definition.MaximumItemLevel);
        item.HasSkill = item.CanHaveSkill() && Rand.NextInt(0, Basis) < row.SkillRate;
        if (Rand.NextInt(0, Basis) < row.LuckRate)
        {
            S19Drops.AddOption(item, ItemOptionTypes.Luck, 0);
        }

        if (row.OptionMax > 0)
        {
            S19Drops.AddOption(item, ItemOptionTypes.Option, Rand.NextInt(Math.Max(row.OptionMin, 1), row.OptionMax + 1));
        }

        if (row.ExcellentMax != 0)
        {
            S19Drops.AddExcellent(item, row.ExcellentMax < 0 ? "-2" : $"-3;{Rand.NextInt(Math.Max(row.ExcellentMin, 1), row.ExcellentMax + 1)}");
        }

        if (definition.MaximumSockets > 0)
        {
            var count = 0;
            while (count < row.Sockets.Length && count < definition.MaximumSockets && Rand.NextInt(0, Basis) < row.Sockets[count])
            {
                count++;
            }

            item.SocketCount = count;
        }

        item.Durability = row.Durability > 0 ? row.Durability : item.GetMaximumDurabilityOfOnePiece();
        return item;
    }

    private List<Item> Roll(Player player, S19Bag bag)
    {
        var created = new List<Item>();
        var draws = Rand.NextInt(bag.DropMin, bag.DropMax + 1);
        foreach (var group in bag.Items.GroupBy(i => i.Group))
        {
            var known = group.Where(i => player.GameContext.Configuration.Items.Any(d => d.Group == i.ItemGroup && d.Number == i.ItemNumber)).ToList();
            var total = known.Sum(i => i.Rate);
            for (var draw = 0; draw < draws && total > 0; draw++)
            {
                var roll = Rand.NextInt(0, total);
                foreach (var row in known)
                {
                    roll -= row.Rate;
                    if (roll < 0)
                    {
                        created.Add(Create(player.GameContext.Configuration.Items.First(d => d.Group == row.ItemGroup && d.Number == row.ItemNumber), row));
                        break;
                    }
                }
            }
        }

        return created;
    }
}
