// <copyright file="S19ElitePotions.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Season19;

using System.Runtime.InteropServices;
using MUnique.OpenMU.AttributeSystem;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// The Season 19 elite potions (group 14): each gives back 100 % of its maximum at once, with the cooldown OpenMU gives every potion (0.5 s).
/// The 100 % is what the public item guides say; the server files do not carry it. The Medium Elite Healing Potion (14/94) has no
/// published value and is not here.
/// </summary>
public abstract class S19ElitePotionConsumeHandler : RecoverConsumeHandlerPlugIn, IItemConsumeHandlerPlugIn
{
    /// <inheritdoc />
    public sealed override object CreateDefaultConfig() => new RecoverConsumeHandlerConfiguration
    {
        TotalRecoverPercentage = 100,
        CooldownTime = TimeSpan.FromSeconds(0.5),
    };
}

/// <summary>Elite Healing Potion (14/70): 100 % of the maximum health.</summary>
[PlugIn]
[Display(Name = "Elite Healing Potion", Description = "Gives back all the health at once.")]
[Guid("5c8fe4d2-572d-5131-9edc-467fd78f8097")]
public class S19ElitePotion70 : S19ElitePotionConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(70, 14);

    /// <inheritdoc />
    protected override AttributeDefinition MaximumAttribute => Stats.MaximumHealth;

    /// <inheritdoc />
    protected override AttributeDefinition CurrentAttribute => Stats.CurrentHealth;
}

/// <summary>Elite Mana Potion (14/71): 100 % of the maximum mana.</summary>
[PlugIn]
[Display(Name = "Elite Mana Potion", Description = "Gives back all the mana at once.")]
[Guid("af4f4764-6f87-5c61-a0a3-e18985ab56b8")]
public class S19ElitePotion71 : S19ElitePotionConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(71, 14);

    /// <inheritdoc />
    protected override AttributeDefinition MaximumAttribute => Stats.MaximumMana;

    /// <inheritdoc />
    protected override AttributeDefinition CurrentAttribute => Stats.CurrentMana;
}

/// <summary>Elite SD Potion (14/133): 100 % of the maximum shield.</summary>
[PlugIn]
[Display(Name = "Elite SD Potion", Description = "Gives back all the shield at once.")]
[Guid("4a9020e4-4d3d-5bc6-b1d3-765f66cce6ac")]
public class S19ElitePotion133 : S19ElitePotionConsumeHandler
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(133, 14);

    /// <inheritdoc />
    protected override AttributeDefinition MaximumAttribute => Stats.MaximumShield;

    /// <inheritdoc />
    protected override AttributeDefinition CurrentAttribute => Stats.CurrentShield;
}
