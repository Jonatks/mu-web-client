// <copyright file="FenrirDelivery.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.CashShop;

using System.Collections.Concurrent;
using System.Runtime.InteropServices;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.CashShop;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// The Horn of Fenrir (13/37) of the Season 19 in-game shop: one horn, with the option its product names. OpenMU's
/// catalog keeps no item options, so they come from the product: <c>ItemExl</c> of the Season 19 server's
/// <c>CashShop/CashShopProduct.xml</c> (Destroy 1, Protect 2, Illusion 4), the same numbers as OpenMU's Fenrir options.
/// </summary>
[PlugIn]
[Display(Name = "Cash Shop: Horn of Fenrir", Description = "Puts the Horn of Fenrir of the Season 19 shop into the inventory, with the option of its product.")]
[Guid("5a3f0c8e-7d21-4b96-8e4a-2f61c9b0d713")]
public class FenrirDeliveryPlugIn : ICashShopProductDeliveryPlugIn
{
    /// <summary>Product sequence of the Season 19 catalog to Fenrir option number (<c>CashShopProduct.xml</c>, <c>ItemExl</c>).</summary>
    private static readonly Dictionary<int, int> Options = new() { [62] = 1, [63] = 2, [64] = 4 };

    private readonly ConcurrentDictionary<Player, Item> _delivered = new();

    /// <inheritdoc />
    public ItemIdentifier Key => new(37, 13);

    /// <inheritdoc />
    public bool CanDeliver(CashShopProduct product) => product.Duration == TimeSpan.Zero && product.ItemDefinition is not null;

    /// <inheritdoc />
    public async ValueTask<CashShopUseResult> DeliverAsync(Player player, CashShopProduct product)
    {
        if (player.Inventory is not { } inventory || product.ItemDefinition is not { } definition)
        {
            return CashShopUseResult.CannotUse;
        }

        var item = player.PersistenceContext.CreateNew<Item>();
        item.Definition = definition;
        item.Durability = definition.Durability;
        if (Options.TryGetValue(product.ProductSequence, out var number))
        {
            foreach (var option in definition.PossibleItemOptions.SelectMany(o => o.PossibleOptions).Where(o => o.Number == number))
            {
                var link = player.PersistenceContext.CreateNew<ItemOptionLink>();
                link.ItemOption = option;
                item.ItemOptions.Add(link);
            }
        }

        if (!await inventory.AddItemAsync(item).ConfigureAwait(false))
        {
            await player.PersistenceContext.DeleteAsync(item).ConfigureAwait(false);
            return CashShopUseResult.InventoryFull;
        }

        this._delivered[player] = item;
        return CashShopUseResult.Success;
    }

    /// <inheritdoc />
    public async ValueTask DeliveredAsync(Player player, CashShopProduct product)
    {
        if (this._delivered.TryRemove(player, out var item))
        {
            await player.InvokeViewPlugInAsync<IItemAppearPlugIn>(p => p.ItemAppearAsync(item)).ConfigureAwait(false);
        }
    }
}
