// <copyright file="CashShopBuffs.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.CashShop;

using System.Runtime.InteropServices;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.AttributeSystem;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.CashShop;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// The period buff items of the Season 19 in-game shop (seals and scrolls sold for 12 hours, 1 or 3 days): using one from
/// the storage starts its buff for the product's duration (the original asks with <c>CMsgBoxIGSUseBuffConfirm</c>), kept
/// in <see cref="CashShopBuffStore"/> and started again on every entering of the world. Effects: the item's
/// <c>MagicEffectDefinition</c> by its Season 19 buff number (mu-web-client ops/faseS/gen_cash_items.py).
/// </summary>
public abstract class CashShopBuffDeliveryPlugIn : ICashShopProductDeliveryPlugIn
{
    /// <summary>Gets the Season 19 buff number of the item (<c>BuffTemplate.xml</c>).</summary>
    protected abstract short Effect { get; }

    /// <inheritdoc />
    public abstract ItemIdentifier Key { get; }

    /// <inheritdoc />
    public bool CanDeliver(CashShopProduct product) => product.Duration > TimeSpan.Zero;

    /// <inheritdoc />
    public async ValueTask<CashShopUseResult> DeliverAsync(Player player, CashShopProduct product)
    {
        // The same buff running: refused, the item stays in the storage.
        if (player.SelectedCharacter is not { } character || Definition(player, this.Effect) is not { } definition
            || player.MagicEffectList.GetActiveEffectsSnapshot().Any(e => e.Definition.Number == definition.Number))
        {
            return CashShopUseResult.CannotUse;
        }

        await CashShopBuffStore.Instance.AddAsync(character.Id, this.Effect, DateTime.UtcNow + product.Duration).ConfigureAwait(false);
        return CashShopUseResult.Success;
    }

    /// <inheritdoc />
    public ValueTask DeliveredAsync(Player player, CashShopProduct product) => StartAsync(player, this.Effect, product.Duration);

    /// <summary>Starts a buff on the player for the time left.</summary>
    public static async ValueTask StartAsync(Player player, short effect, TimeSpan left)
    {
        if (Definition(player, effect) is not { } definition || player.Attributes is not { } attributes || left <= TimeSpan.Zero)
        {
            return;
        }

        if (player.MagicEffectList.TryGetActiveEffectOfSubType(definition.SubType) is { } existing)
        {
            await existing.DisposeAsync().ConfigureAwait(false);
        }

        var boosts = definition.PowerUpDefinitions
            .Where(p => p.Boost is not null && p.TargetAttribute is not null)
            .Select(p => new MagicEffect.ElementWithTarget(attributes.CreateElement(p), p.TargetAttribute!))
            .ToArray();
        await player.MagicEffectList.AddEffectAsync(new MagicEffect(left, definition, boosts)).ConfigureAwait(false);
    }

    private static MagicEffectDefinition? Definition(Player player, short effect) =>
        player.GameContext.Configuration.MagicEffects.FirstOrDefault(m => m.Number == effect);
}

/// <summary>Starts the running period buffs again when a character enters the world.</summary>
[PlugIn]
[Display(Name = "Cash Shop Buffs", Description = "Starts the running buffs of the Season 19 in-game shop's period items when a character enters the world.")]
[Guid("7d1e3b52-9a40-4c86-b2f1-6e0c5a8d4f17")]
public class CashShopBuffsPlugIn : IPlayerStateChangedPlugIn
{
    /// <summary>The "Item Drop Rate" of the Season 19 buffs (effect 7, "Increases Item Drop Rate to 150%" adds 0.5), made by gen_cash_items.py.</summary>
    public static readonly AttributeDefinition ItemDropRate = new(new Guid("5c0e7a3d-41b8-4f6e-9a2c-d7e18b05f36a"), "Item Drop Rate", "Season 19 item drop rate increase (fork DropHooks).");

    /// <summary>Initializes a new instance of the <see cref="CashShopBuffsPlugIn"/> class; it fills the drop hook of the fork.</summary>
    public CashShopBuffsPlugIn() => DropHooks.ItemDropFactor = p => 1.0 + (p.Attributes?[ItemDropRate] ?? 0);

    /// <inheritdoc />
    public async ValueTask PlayerStateChangedAsync(Player player, State previousState, State currentState)
    {
        if (currentState != PlayerState.EnteredWorld || previousState != PlayerState.CharacterSelection || player.SelectedCharacter is not { } character)
        {
            return;
        }

        try
        {
            foreach (var (effect, expiresAt) in await CashShopBuffStore.Instance.ActiveAsync(character.Id).ConfigureAwait(false))
            {
                await CashShopBuffDeliveryPlugIn.StartAsync(player, effect, expiresAt.ToUniversalTime() - DateTime.UtcNow).ConfigureAwait(false);
            }
        }
        catch (Exception ex)
        {
            player.Logger.LogError(ex, "Cash shop buffs could not be started for {Character}", character.Name);
        }
    }
}
