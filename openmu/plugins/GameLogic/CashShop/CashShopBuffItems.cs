// <copyright file="CashShopBuffItems.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.CashShop;

using System.Runtime.InteropServices;
using MUnique.OpenMU.PlugIns;

// One delivery per period item of the Season 19 in-game shop (the strategy is chosen by item); the list is the one of
// mu-web-client ops/faseS/gen_cash_items.py. Item (group, number) and Season 19 buff number.

/// <summary>Uses the Seal of Healing (13/62): Season 19 buff 87.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Seal of Healing", Description = "Starts the Seal of Healing buff for the bought period.")]
[Guid("8bf623d2-1f85-59f1-8171-8ede42b04b2b")]
public class SealOfHealingDeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(62, 13);

    /// <inheritdoc />
    protected override short Effect => 87;
}

/// <summary>Uses the Seal of Ascension II (13/180): Season 19 buff 193.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Seal of Ascension II", Description = "Starts the Seal of Ascension II buff for the bought period.")]
[Guid("a5b5f6d1-2813-5eb7-8bd4-ce55dfba5926")]
public class SealOfAscension2DeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(180, 13);

    /// <inheritdoc />
    protected override short Effect => 193;
}

/// <summary>Uses the Master Seal of Ascension II (13/181): Season 19 buff 194.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Master Seal of Ascension II", Description = "Starts the Master Seal of Ascension II buff for the bought period.")]
[Guid("72d97a5e-c6fd-59e4-a44f-58d8654bba8a")]
public class MasterSealOfAscension2DeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(181, 13);

    /// <inheritdoc />
    protected override short Effect => 194;
}

/// <summary>Uses the Scroll of Quickness (14/72): Season 19 buff 44.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Scroll of Quickness", Description = "Starts the Scroll of Quickness buff for the bought period.")]
[Guid("ab9ddeed-b3c5-5073-8cf9-737850d62001")]
public class ScrollOfQuicknessDeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(72, 14);

    /// <inheritdoc />
    protected override short Effect => 44;
}

/// <summary>Uses the Scroll of Defense (14/73): Season 19 buff 45.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Scroll of Defense", Description = "Starts the Scroll of Defense buff for the bought period.")]
[Guid("b9030033-33fa-59e3-8d76-555b8fab0f99")]
public class ScrollOfDefenseDeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(73, 14);

    /// <inheritdoc />
    protected override short Effect => 45;
}

/// <summary>Uses the Scroll of Wrath (14/74): Season 19 buff 46.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Scroll of Wrath", Description = "Starts the Scroll of Wrath buff for the bought period.")]
[Guid("4acf40ce-f12a-5b6f-831b-5a5cfee273a1")]
public class ScrollOfWrathDeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(74, 14);

    /// <inheritdoc />
    protected override short Effect => 46;
}

/// <summary>Uses the Scroll of Wizardry (14/75): Season 19 buff 47.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Scroll of Wizardry", Description = "Starts the Scroll of Wizardry buff for the bought period.")]
[Guid("60566456-74cf-57e9-99aa-524e576bce1e")]
public class ScrollOfWizardryDeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(75, 14);

    /// <inheritdoc />
    protected override short Effect => 47;
}

/// <summary>Uses the Scroll of Health (14/76): Season 19 buff 48.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Scroll of Health", Description = "Starts the Scroll of Health buff for the bought period.")]
[Guid("579a33c5-ed3a-5c8c-a2e3-5a7daf5eae56")]
public class ScrollOfHealthDeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(76, 14);

    /// <inheritdoc />
    protected override short Effect => 48;
}

/// <summary>Uses the Scroll of Mana (14/77): Season 19 buff 49.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Scroll of Mana", Description = "Starts the Scroll of Mana buff for the bought period.")]
[Guid("8ecd2016-b9be-59e4-ada5-31701b6adc88")]
public class ScrollOfManaDeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(77, 14);

    /// <inheritdoc />
    protected override short Effect => 49;
}

/// <summary>Uses the Scroll of Healing (14/140): Season 19 buff 121.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Scroll of Healing", Description = "Starts the Scroll of Healing buff for the bought period.")]
[Guid("24623cd5-e18e-53e3-83a8-2706bece50c9")]
public class ScrollOfHealingDeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(140, 14);

    /// <inheritdoc />
    protected override short Effect => 121;
}

/// <summary>Uses the Seal of Wealth (13/44): Season 19 buff 30.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Seal of Wealth", Description = "Starts the Seal of Wealth buff for the bought period.")]
[Guid("2ac5e1fa-5c6e-5910-9875-d16567b2971e")]
public class SealOfWealthDeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(44, 13);

    /// <inheritdoc />
    protected override short Effect => 30;
}

/// <summary>Uses the Seal of Divinity (13/63): Season 19 buff 88.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Seal of Divinity", Description = "Starts the Seal of Divinity buff for the bought period.")]
[Guid("36ff3661-7434-5e69-b5f4-4d89ac05b255")]
public class SealOfDivinityDeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(63, 13);

    /// <inheritdoc />
    protected override short Effect => 88;
}

/// <summary>Uses the Master Seal of Wealth (13/94): Season 19 buff 102.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Master Seal of Wealth", Description = "Starts the Master Seal of Wealth buff for the bought period.")]
[Guid("c4a7e1d9-6b3f-5d28-9e0a-1f5b72c8d3a4")]
public class MasterSealOfWealthDeliveryPlugIn : CashShopBuffDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(94, 13);

    /// <inheritdoc />
    protected override short Effect => 102;
}
