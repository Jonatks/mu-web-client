// <copyright file="IPeriodItemsViewPlugIn.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Views.CashShop;

using MUnique.OpenMU.DataModel.Entities;

/// <summary>
/// View plugin which tells the client when its period items end (D2 11 and D2 12 of the original client).
/// </summary>
public interface IPeriodItemsViewPlugIn : IViewPlugIn
{
    /// <summary>
    /// Sends the end of each given item: the count first, then one entry per item with its code, its slot and its end.
    /// </summary>
    /// <param name="ends">The items in the inventory (or worn) and the UTC time each one ends.</param>
    ValueTask ShowPeriodItemsAsync(IReadOnlyList<(Item Item, DateTime EndsAt)> ends);
}
