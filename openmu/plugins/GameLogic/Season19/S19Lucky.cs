// <copyright file="S19Lucky.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Season19;

using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// The Lucky Items of the Season 19 (pieces 7 to 11 of the sets in <see cref="S19LuckyCatalog"/>, mu-web-client ops/faseS/gen_lucky.py).
/// A ticket (13/135 to 13/144) is used from the inventory and gives one piece of its slot that the character's class can wear (the original
/// does it at David in Elbeland): with its ancient set bonus, level 0 and full durability. What the guides leave without numbers is not
/// given: the random level, and the extra options (Jewel of Life, luck). The Jewel of Extension (14/160) dropped on a piece with durability
/// left puts it back to 100 %; at zero the piece is lost for good. A piece worn loses 1 durability every 40 minutes (counted from the moment
/// the server sees it worn, so a new login starts the 40 minutes again). The hits of combat still wear it like any armor.
/// </summary>
public abstract class S19LuckyTicketConsumeHandler : BaseConsumeHandlerPlugIn
{
    /// <inheritdoc />
    public override async ValueTask<bool> ConsumeItemAsync(Player player, Item item, Item? targetItem, FruitUsage fruitUsage)
    {
        if (!this.CheckPreconditions(player, item) || player.SelectedCharacter?.CharacterClass is not { } characterClass
            || !S19LuckyCatalog.Tickets.TryGetValue(this.Key.Number ?? 0, out var ticket))
        {
            return false;
        }

        var pieces = ticket.Numbers
            .Select(n => player.GameContext.Configuration.Items.FirstOrDefault(d => d.Group == ticket.Group && d.Number == n))
            .Where(d => d is not null && d.QualifiedCharacters.Contains(characterClass))
            .ToList();
        if (pieces.Count == 0)
        {
            return false;
        }

        var created = new TemporaryItem { Definition = pieces[Rand.NextInt(0, pieces.Count)] };
        var set = created.Definition!.PossibleItemSetGroups
            .Where(g => g.Options?.PossibleOptions.Any(o => object.Equals(o.OptionType, ItemOptionTypes.AncientOption)) ?? false)
            .FirstOrDefault();
        if (set?.Items.FirstOrDefault(i => object.Equals(i.ItemDefinition, created.Definition)) is { } itemOfSet)
        {
            created.ItemSetGroups.Add(itemOfSet);
            if (itemOfSet.BonusOption is { } bonus)
            {
                created.ItemOptions.Add(new ItemOptionLink { ItemOption = bonus, Level = bonus.LevelDependentOptions.Select(o => o.Level).SelectRandom() });
            }
        }

        created.Durability = created.GetMaximumDurabilityOfOnePiece();
        await this.ConsumeSourceItemAsync(player, item).ConfigureAwait(false);
        await S19ItemBoxConsumeHandler.GiveAsync(player, created).ConfigureAwait(false);
        return true;
    }
}

/// <summary>1st Lucky Armor Ticket (13/135): one armor piece of the Lucky sets.</summary>
[PlugIn]
[Display(Name = "1st Lucky Armor Ticket", Description = "Gives a Lucky Item armor piece for the character's class.")]
[Guid("365086ae-381a-4773-b9e6-593ffb8e052f")]
public class S19LuckyTicket135 : S19LuckyTicketConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(135, 13);
}

/// <summary>1st Lucky Pants Ticket (13/136): one pants piece of the Lucky sets.</summary>
[PlugIn]
[Display(Name = "1st Lucky Pants Ticket", Description = "Gives a Lucky Item pants piece for the character's class.")]
[Guid("377f7132-0cb5-4b7f-989d-c9dccfbb3a95")]
public class S19LuckyTicket136 : S19LuckyTicketConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(136, 13);
}

/// <summary>1st Lucky Helm Ticket (13/137): one helm piece of the Lucky sets.</summary>
[PlugIn]
[Display(Name = "1st Lucky Helm Ticket", Description = "Gives a Lucky Item helm piece for the character's class.")]
[Guid("d437125f-90bf-4f24-a675-7a6de6bc9cfb")]
public class S19LuckyTicket137 : S19LuckyTicketConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(137, 13);
}

/// <summary>1st Lucky Gloves Ticket (13/138): one gloves piece of the Lucky sets.</summary>
[PlugIn]
[Display(Name = "1st Lucky Gloves Ticket", Description = "Gives a Lucky Item gloves piece for the character's class.")]
[Guid("fdcda5a1-2792-47c9-89cd-2f16226aebcb")]
public class S19LuckyTicket138 : S19LuckyTicketConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(138, 13);
}

/// <summary>1st Lucky Boots Ticket (13/139): one boots piece of the Lucky sets.</summary>
[PlugIn]
[Display(Name = "1st Lucky Boots Ticket", Description = "Gives a Lucky Item boots piece for the character's class.")]
[Guid("d1a45fe9-d9b5-44f4-bb3c-652cd16ed5ea")]
public class S19LuckyTicket139 : S19LuckyTicketConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(139, 13);
}

/// <summary>2nd Lucky Armor Ticket (13/140): one armor piece of the Lucky sets.</summary>
[PlugIn]
[Display(Name = "2nd Lucky Armor Ticket", Description = "Gives a Lucky Item armor piece for the character's class.")]
[Guid("295299d7-8521-4305-a72e-c36b9b006849")]
public class S19LuckyTicket140 : S19LuckyTicketConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(140, 13);
}

/// <summary>2nd Lucky Pants Ticket (13/141): one pants piece of the Lucky sets.</summary>
[PlugIn]
[Display(Name = "2nd Lucky Pants Ticket", Description = "Gives a Lucky Item pants piece for the character's class.")]
[Guid("4588b696-19d7-4631-bb2b-ae849e775aaf")]
public class S19LuckyTicket141 : S19LuckyTicketConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(141, 13);
}

/// <summary>2nd Lucky Helm Ticket (13/142): one helm piece of the Lucky sets.</summary>
[PlugIn]
[Display(Name = "2nd Lucky Helm Ticket", Description = "Gives a Lucky Item helm piece for the character's class.")]
[Guid("6145659f-b394-4216-a167-1f50429a04dc")]
public class S19LuckyTicket142 : S19LuckyTicketConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(142, 13);
}

/// <summary>2nd Lucky Gloves Ticket (13/143): one gloves piece of the Lucky sets.</summary>
[PlugIn]
[Display(Name = "2nd Lucky Gloves Ticket", Description = "Gives a Lucky Item gloves piece for the character's class.")]
[Guid("b185a2f5-42cd-4b28-bfcc-ae3d915621eb")]
public class S19LuckyTicket143 : S19LuckyTicketConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(143, 13);
}

/// <summary>2nd Lucky Boots Ticket (13/144): one boots piece of the Lucky sets.</summary>
[PlugIn]
[Display(Name = "2nd Lucky Boots Ticket", Description = "Gives a Lucky Item boots piece for the character's class.")]
[Guid("061c01d8-88b3-4232-8db2-b8c887d37cd8")]
public class S19LuckyTicket144 : S19LuckyTicketConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(144, 13);
}

/// <summary>Jewel of Extension (14/160): dropped on a Lucky Item piece it brings the durability back to the maximum (not when it is at zero).</summary>
[PlugIn]
[Display(Name = "Jewel of Extension", Description = "Repairs a Lucky Item piece to full durability.")]
[Guid("4eab736c-3e5b-4621-9cd6-742f9cb51b9e")]
public class S19JewelOfExtension : BaseConsumeHandlerPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(160, 14);

    /// <inheritdoc />
    public override async ValueTask<bool> ConsumeItemAsync(Player player, Item item, Item? targetItem, FruitUsage fruitUsage)
    {
        if (!this.CheckPreconditions(player, item) || targetItem?.Definition is not { } definition || !S19LuckyCatalog.IsLucky(definition.Group, definition.Number)
            || targetItem.Durability <= 0 || player.Inventory is not { } inventory)
        {
            return false;
        }

        var previousFactor = targetItem.GetCurrentDurabilityFactor();
        targetItem.Durability = targetItem.GetMaximumDurabilityOfOnePiece();
        if (inventory.EquippedItems.Contains(targetItem) && previousFactor != targetItem.GetCurrentDurabilityFactor())
        {
            await inventory.AsInventoryStorage!.RaiseEquippedItemsChangedAsync(targetItem, true).ConfigureAwait(false);
        }

        await player.InvokeViewPlugInAsync<IItemDurabilityChangedPlugIn>(p => p.ItemDurabilityChangedAsync(targetItem, false)).ConfigureAwait(false);
        await this.ConsumeSourceItemAsync(player, item).ConfigureAwait(false);
        return true;
    }
}

/// <summary>The time wear of the Lucky Items: every 40 minutes worn, 1 point of durability (the guides give no other rule).</summary>
[PlugIn]
[Display(Name = "Lucky Item Wear", Description = "Takes 1 durability from every worn Lucky Item each 40 minutes.")]
[Guid("92b835a4-abe5-440a-85ff-7926f1e77d16")]
public class S19LuckyWearPlugIn : IPeriodicTaskPlugIn
{
    private static readonly TimeSpan Period = TimeSpan.FromMinutes(40);

    private readonly ConditionalWeakTable<Item, StrongBox<DateTime>> _due = new();

    /// <summary>Initializes a new instance of the <see cref="S19LuckyWearPlugIn"/> class; the fork's hits don't wear a Lucky Item (patch 0010).</summary>
    public S19LuckyWearPlugIn() => ItemHooks.NoHitWear = item => item.Definition is { } d && S19LuckyCatalog.IsLucky(d.Group, d.Number);

    /// <inheritdoc />
    public async ValueTask ExecuteTaskAsync(GameContext gameContext)
    {
        await gameContext.ForEachPlayerAsync(async player =>
        {
            if (player.SelectedCharacter is null || player.PlayerState.CurrentState.IsDisconnectedOrFinished())
            {
                return;
            }

            var now = DateTime.UtcNow;
            foreach (var item in player.Inventory?.EquippedItems.Where(i => i.Definition is { } d && S19LuckyCatalog.IsLucky(d.Group, d.Number) && i.Durability > 0).ToList() ?? [])
            {
                var due = this._due.GetValue(item, _ => new StrongBox<DateTime>(now + Period));
                if (now >= due.Value)
                {
                    due.Value = now + Period;
                    await player.DecreaseItemDurabilityAsync(item, 1).ConfigureAwait(false);
                }
            }
        }).ConfigureAwait(false);
    }

    /// <inheritdoc />
    public void ForceStart()
    {
        // Nothing to start: it only counts time.
    }
}
