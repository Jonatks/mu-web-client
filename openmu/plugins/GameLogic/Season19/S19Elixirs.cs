// <copyright file="S19Elixirs.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Season19;

using System.Runtime.InteropServices;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.CashShop;
using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// The Season 19 elixirs (14/78 to 14/82, BuffTemplate.xml buffs 50 to 54): drinking one adds 50 points to its stat for 10 days
/// (864000 s). The time is kept in <see cref="CashShopBuffStore"/> and the buff starts again on every entering of the world,
/// like the period items of the shop. One that is running is not drunk again. The five are different effects, so they add up.
/// </summary>
public abstract class S19ElixirConsumeHandler : BaseConsumeHandlerPlugIn
{
    private static readonly TimeSpan Duration = TimeSpan.FromSeconds(864000);

    /// <summary>Gets the Season 19 buff number of the elixir.</summary>
    protected abstract short Effect { get; }

    /// <inheritdoc />
    public override async ValueTask<bool> ConsumeItemAsync(Player player, Item item, Item? targetItem, FruitUsage fruitUsage)
    {
        if (!this.CheckPreconditions(player, item)
            || player.SelectedCharacter is not { } character
            || player.GameContext.Configuration.MagicEffects.FirstOrDefault(m => m.Number == this.Effect) is not { } definition
            || player.MagicEffectList.GetActiveEffectsSnapshot().Any(e => e.Definition.Number == definition.Number))
        {
            return false;
        }

        await CashShopBuffStore.Instance.AddAsync(character.Id, this.Effect, DateTime.UtcNow + Duration).ConfigureAwait(false);
        await CashShopBuffDeliveryPlugIn.StartAsync(player, this.Effect, Duration).ConfigureAwait(false);
        await this.ConsumeSourceItemAsync(player, item).ConfigureAwait(false);
        return true;
    }
}

/// <summary>Elixir of Strength (14/78): +50 Strength for 10 days.</summary>
[PlugIn]
[Display(Name = "Elixir of Strength", Description = "Adds 50 points of strength for 10 days.")]
[Guid("e48ef296-d4cf-4dee-9744-d8004b23e670")]
public class S19Elixir78 : S19ElixirConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(78, 14);

    /// <inheritdoc />
    protected override short Effect => 50;
}

/// <summary>Elixir of Agility (14/79): +50 Agility for 10 days.</summary>
[PlugIn]
[Display(Name = "Elixir of Agility", Description = "Adds 50 points of agility for 10 days.")]
[Guid("0a53f983-34f9-4817-84fa-68e1a30239c0")]
public class S19Elixir79 : S19ElixirConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(79, 14);

    /// <inheritdoc />
    protected override short Effect => 51;
}

/// <summary>Elixir of Health (14/80): +50 Health for 10 days.</summary>
[PlugIn]
[Display(Name = "Elixir of Health", Description = "Adds 50 points of health for 10 days.")]
[Guid("ddc83a54-36d0-4c04-ae9e-a251bd8fc9a1")]
public class S19Elixir80 : S19ElixirConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(80, 14);

    /// <inheritdoc />
    protected override short Effect => 52;
}

/// <summary>Elixir of Energy (14/81): +50 Energy for 10 days.</summary>
[PlugIn]
[Display(Name = "Elixir of Energy", Description = "Adds 50 points of energy for 10 days.")]
[Guid("a28cc4f6-6b91-496f-8c63-9545dcfd4eaa")]
public class S19Elixir81 : S19ElixirConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(81, 14);

    /// <inheritdoc />
    protected override short Effect => 53;
}

/// <summary>Elixir of Control (14/82): +50 Control for 10 days.</summary>
[PlugIn]
[Display(Name = "Elixir of Control", Description = "Adds 50 points of control for 10 days.")]
[Guid("b9b232c8-0654-4f97-8ea5-5c4076dcff71")]
public class S19Elixir82 : S19ElixirConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(82, 14);

    /// <inheritdoc />
    protected override short Effect => 54;
}
