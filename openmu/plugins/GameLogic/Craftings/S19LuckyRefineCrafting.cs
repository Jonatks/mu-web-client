// <copyright file="S19LuckyRefineCrafting.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Craftings;

using MUnique.OpenMU.DataModel.Configuration.ItemCrafting;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.PlayerActions.Items;
using MUnique.OpenMU.GameLogic.Views.NPC;

/// <summary>
/// The refinery of David (mix 52, the Lucky Item window): one Lucky Item piece becomes a Jewel of Extension (14/160) with 60 %
/// when its durability is full and 10 % when it is not (muonlinefanz Lucky guide); the piece is lost either way (the original
/// window empties its tray after a failure, LuckyItemWnd.cpp GetResult). The pieces, 0 zen and the 100 % cap come from the crafting
/// data (mu-assets s19/server/faseS/s19_lucky_refine.sql).
/// </summary>
public class S19LuckyRefineCrafting : SimpleItemCraftingHandler
{
    private const byte FullDurabilityRate = 60;
    private const byte WornRate = 10;

    /// <summary>
    /// Initializes a new instance of the <see cref="S19LuckyRefineCrafting"/> class.
    /// </summary>
    /// <param name="settings">The settings.</param>
    public S19LuckyRefineCrafting(SimpleCraftingSettings settings)
        : base(settings)
    {
    }

    /// <inheritdoc />
    public override CraftingResult? TryGetRequiredItems(Player player, out IList<CraftingRequiredItemLink> items, out byte successRate)
    {
        if (base.TryGetRequiredItems(player, out items, out successRate) is { } error)
        {
            return error;
        }

        var pieces = items.SelectMany(link => link.Items).ToList();
        if (pieces.Count != 1 || (player.TemporaryStorage?.Items.Count() ?? 0) != 1)
        {
            return CraftingResult.IncorrectMixItems;
        }

        successRate = pieces[0].Durability >= pieces[0].GetMaximumDurabilityOfOnePiece() ? FullDurabilityRate : WornRate;
        return default;
    }

    /// <inheritdoc />
    protected override async ValueTask<List<Item>> CreateOrModifyResultItemsAsync(IList<CraftingRequiredItemLink> requiredItems, Player player, byte socketSlot, byte successRate)
    {
        var definition = player.GameContext.Configuration.Items.FirstOrDefault(d => d.Group == 14 && d.Number == 160);
        if (definition is null)
        {
            return [];
        }

        var jewel = player.PersistenceContext.CreateNew<Item>();
        jewel.Definition = definition;
        jewel.Durability = 1;
        await player.TemporaryStorage!.AddItemAsync(jewel).ConfigureAwait(false);
        return [jewel];
    }
}
