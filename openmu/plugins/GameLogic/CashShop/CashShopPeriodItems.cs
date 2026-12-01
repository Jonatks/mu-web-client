// <copyright file="CashShopPeriodItems.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.CashShop;

using System.Collections.Concurrent;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.CashShop;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.Persistence.EntityFramework;
using MUnique.OpenMU.PlugIns;
using Npgsql;

/// <summary>
/// The items of the Season 19 in-game shop that expire (the pets sold for 12 hours to 30 days): their ends, kept in
/// <c>mu_plugins.cash_period_items</c> and in memory for the fork's <see cref="ItemHooks.IsPeriodItem"/>.
/// </summary>
public sealed class CashShopPeriodItemStore
{
    private const string CreateSql = """
        CREATE SCHEMA IF NOT EXISTS mu_plugins;
        CREATE TABLE IF NOT EXISTS mu_plugins.cash_period_items (
            item_id uuid PRIMARY KEY,
            character_id uuid NOT NULL,
            expires_at timestamptz NOT NULL);
        """;

    private readonly ConcurrentDictionary<Guid, DateTime> _ends = new();

    private string? _connectionString;

    private Task? _loaded;

    private CashShopPeriodItemStore()
    {
    }

    /// <summary>Gets the instance.</summary>
    public static CashShopPeriodItemStore Instance { get; } = new();

    private string ConnectionString => this._connectionString ??=
        new ConfigFileDatabaseConnectionStringProvider().GetConnectionSetting(typeof(EntityDataContext)).ConnectionString
        ?? throw new InvalidOperationException("OpenMU has no admin connection string.");

    /// <summary>Determines whether the item expires.</summary>
    public bool Contains(Item item) => this._ends.ContainsKey(item.GetId());

    /// <summary>Determines whether the item has expired.</summary>
    public bool HasExpired(Item item) => this._ends.TryGetValue(item.GetId(), out var end) && end <= DateTime.UtcNow;

    /// <summary>Gets the end of an item that expires, or null.</summary>
    public DateTime? EndOf(Item item) => this._ends.TryGetValue(item.GetId(), out var end) ? end : null;

    /// <summary>Loads the ends once (again after a failure).</summary>
    public Task LoadAsync() => this._loaded ??= this.LoadOnceAsync();

    /// <summary>Adds an item that ends at the given time.</summary>
    public async ValueTask AddAsync(Item item, Guid characterId, DateTime expiresAt)
    {
        await this.LoadAsync().ConfigureAwait(false);
        this._ends[item.GetId()] = expiresAt;
        await this.ExecuteAsync(
            "INSERT INTO mu_plugins.cash_period_items (item_id, character_id, expires_at) VALUES (@item, @character, @end) ON CONFLICT (item_id) DO UPDATE SET expires_at = @end",
            c =>
            {
                c.Parameters.AddWithValue("item", item.GetId());
                c.Parameters.AddWithValue("character", characterId);
                c.Parameters.AddWithValue("end", expiresAt);
            }).ConfigureAwait(false);
    }

    /// <summary>Forgets an item that was removed.</summary>
    public async ValueTask RemoveAsync(Guid itemId)
    {
        this._ends.TryRemove(itemId, out _);
        await this.ExecuteAsync("DELETE FROM mu_plugins.cash_period_items WHERE item_id = @item", c => c.Parameters.AddWithValue("item", itemId)).ConfigureAwait(false);
    }

    private async Task LoadOnceAsync()
    {
        try
        {
            await this.ReadAsync().ConfigureAwait(false);
        }
        catch
        {
            this._loaded = null;
            throw;
        }
    }

    private async Task ReadAsync()
    {
        await this.ExecuteAsync(CreateSql, null).ConfigureAwait(false);
        await using var connection = new NpgsqlConnection(this.ConnectionString);
        await connection.OpenAsync().ConfigureAwait(false);
        await using var command = new NpgsqlCommand("SELECT item_id, expires_at FROM mu_plugins.cash_period_items", connection);
        await using var reader = await command.ExecuteReaderAsync().ConfigureAwait(false);
        while (await reader.ReadAsync().ConfigureAwait(false))
        {
            this._ends[reader.GetGuid(0)] = reader.GetFieldValue<DateTime>(1).ToUniversalTime();
        }
    }

    private async Task ExecuteAsync(string sql, Action<NpgsqlCommand>? parameters)
    {
        await using var connection = new NpgsqlConnection(this.ConnectionString);
        await connection.OpenAsync().ConfigureAwait(false);
        await using var command = new NpgsqlCommand(sql, connection);
        parameters?.Invoke(command);
        await command.ExecuteNonQueryAsync().ConfigureAwait(false);
    }
}

/// <summary>
/// A pet of the Season 19 in-game shop sold for a period: it goes to the inventory and ends after the product's
/// duration ("Pets purchased from the Cash Item Shop do not lose HP but rather have an expiration time and date").
/// Until then it can't be traded, sold or put into a personal store (the fork's <see cref="ItemHooks"/>).
/// </summary>
public abstract class CashShopPeriodPetDeliveryPlugIn : ICashShopProductDeliveryPlugIn
{
    private readonly ConcurrentDictionary<Player, Item> _delivered = new();

    /// <inheritdoc />
    public abstract ItemIdentifier Key { get; }

    /// <inheritdoc />
    public bool CanDeliver(CashShopProduct product) => product.Duration > TimeSpan.Zero && product.ItemDefinition is not null;

    /// <inheritdoc />
    public async ValueTask<CashShopUseResult> DeliverAsync(Player player, CashShopProduct product)
    {
        if (player.Inventory is not { } inventory || player.SelectedCharacter is not { } character || product.ItemDefinition is not { } definition)
        {
            return CashShopUseResult.CannotUse;
        }

        var item = player.PersistenceContext.CreateNew<Item>();
        item.Definition = definition;
        item.Durability = definition.Durability;
        if (item.GetId() == Guid.Empty)
        {
            // Without an id its end can't be kept: better not to hand out a pet that never ends.
            await player.PersistenceContext.DeleteAsync(item).ConfigureAwait(false);
            return CashShopUseResult.CannotUse;
        }

        if (!await inventory.AddItemAsync(item).ConfigureAwait(false))
        {
            await player.PersistenceContext.DeleteAsync(item).ConfigureAwait(false);
            return CashShopUseResult.InventoryFull;
        }

        await CashShopPeriodItemStore.Instance.AddAsync(item, character.Id, DateTime.UtcNow + product.Duration).ConfigureAwait(false);
        this._delivered[player] = item;
        return CashShopUseResult.Success;
    }

    /// <inheritdoc />
    public async ValueTask DeliveredAsync(Player player, CashShopProduct product)
    {
        if (this._delivered.TryRemove(player, out var item))
        {
            await player.InvokeViewPlugInAsync<IItemAppearPlugIn>(p => p.ItemAppearAsync(item)).ConfigureAwait(false);
            if (CashShopPeriodItemStore.Instance.EndOf(item) is { } end)
            {
                await player.InvokeViewPlugInAsync<IPeriodItemsViewPlugIn>(p => p.ShowPeriodItemsAsync([(item, end)])).ConfigureAwait(false);
            }
        }
    }
}

/// <summary>
/// Removes the ended period items of the players in the game, every minute; fills the fork's item hook; tells each
/// player's client when its period items end, once its inventory is in (D2 11 and D2 12).
/// </summary>
[PlugIn]
[Display(Name = "Cash Shop Period Items", Description = "Removes the Season 19 shop's period pets when their time is over, keeps them from being traded or sold and tells the client when they end.")]
[Guid("b0f2c6d4-8e13-4a7f-9c25-3d6e1a7b4f90")]
public class CashShopPeriodItemsPlugIn : IPeriodicTaskPlugIn
{
    private static readonly TimeSpan Interval = TimeSpan.FromMinutes(1);

    private static readonly TimeSpan TellDelay = TimeSpan.FromSeconds(3);

    /// <summary>The inventories whose period items the client was told about (a new one is made at each character selection).</summary>
    private readonly ConditionalWeakTable<object, StrongBox<DateTime>> _told = new();

    private DateTime _nextRunUtc = DateTime.UtcNow;

    /// <summary>Initializes a new instance of the <see cref="CashShopPeriodItemsPlugIn"/> class.</summary>
    public CashShopPeriodItemsPlugIn()
    {
        ItemHooks.IsPeriodItem = CashShopPeriodItemStore.Instance.Contains;

        // The ends are read at start, so the first inventory already carries the fork's period bit.
        _ = CashShopPeriodItemStore.Instance.LoadAsync().ContinueWith(_ => { }, TaskScheduler.Default);
    }

    /// <inheritdoc />
    public async ValueTask ExecuteTaskAsync(GameContext gameContext)
    {
        var store = CashShopPeriodItemStore.Instance;
        var expire = DateTime.UtcNow >= this._nextRunUtc;
        if (expire)
        {
            this._nextRunUtc = DateTime.UtcNow + Interval;
        }

        try
        {
            await store.LoadAsync().ConfigureAwait(false);
            await gameContext.ForEachPlayerAsync(async player =>
            {
                if (player.SelectedCharacter is null || player.PlayerState.CurrentState.IsDisconnectedOrFinished())
                {
                    return;
                }

                if (expire)
                {
                    await RemoveEndedAsync(player, store).ConfigureAwait(false);
                }

                await this.TellEndsAsync(player, store).ConfigureAwait(false);
            }).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            gameContext.LoggerFactory.CreateLogger(this.GetType().Name).LogWarning(ex, "Cash shop period items could not be checked.");
        }
    }

    /// <inheritdoc />
    public void ForceStart() => this._nextRunUtc = DateTime.UtcNow;

    private static async ValueTask RemoveEndedAsync(Player player, CashShopPeriodItemStore store)
    {
        foreach (var item in player.Inventory?.Items.Where(store.HasExpired).ToList() ?? [])
        {
            await player.DestroyInventoryItemAsync(item).ConfigureAwait(false);
            await store.RemoveAsync(item.GetId()).ConfigureAwait(false);
        }

        // The vault while it is closed; an open one waits for the next minute.
        if (player.Vault is null && player.Account?.Vault is { } vault)
        {
            foreach (var item in vault.Items.Where(store.HasExpired).ToList())
            {
                vault.Items.Remove(item);
                await player.PersistenceContext.DeleteAsync(item).ConfigureAwait(false);
                await store.RemoveAsync(item.GetId()).ConfigureAwait(false);
            }
        }
    }

    /// <summary>
    /// Once per inventory, a few seconds after the player is in the world: the client gets its inventory in the same
    /// moment the state changes, and an end for an item it does not have yet would be lost.
    /// </summary>
    private async ValueTask TellEndsAsync(Player player, CashShopPeriodItemStore store)
    {
        if (player.Inventory is not { } inventory || player.PlayerState.CurrentState != PlayerState.EnteredWorld)
        {
            return;
        }

        if (!this._told.TryGetValue(inventory, out var seen))
        {
            this._told.Add(inventory, new StrongBox<DateTime>(DateTime.UtcNow));
            return;
        }

        if (seen.Value == DateTime.MaxValue || DateTime.UtcNow - seen.Value < TellDelay)
        {
            return;
        }

        seen.Value = DateTime.MaxValue;
        var ends = inventory.Items
            .Select(item => (Item: item, End: store.EndOf(item)))
            .Where(e => e.End is not null)
            .Select(e => (e.Item, e.End!.Value))
            .ToList();
        if (ends.Count > 0)
        {
            await player.InvokeViewPlugInAsync<IPeriodItemsViewPlugIn>(p => p.ShowPeriodItemsAsync(ends)).ConfigureAwait(false);
        }
    }
}

/// <summary>The Demon (13/64) of the Season 19 shop, for its period.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Demon", Description = "Puts the Demon of the Season 19 shop into the inventory until its period ends.")]
[Guid("6ff70343-fc15-5721-ad6a-ec6329212527")]
public class DemonPeriodDeliveryPlugIn : CashShopPeriodPetDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(64, 13);
}

/// <summary>The Spirit of Guardian (13/65) of the Season 19 shop, for its period.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Spirit of Guardian", Description = "Puts the Spirit of Guardian of the Season 19 shop into the inventory until its period ends.")]
[Guid("4691b725-17ab-5b91-aacb-90cfcb19abd2")]
public class SpiritOfGuardianPeriodDeliveryPlugIn : CashShopPeriodPetDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(65, 13);
}

/// <summary>The Pet Panda (13/80) of the Season 19 shop, for its period.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Pet Panda", Description = "Puts the Pet Panda of the Season 19 shop into the inventory until its period ends.")]
[Guid("3a1ac780-edfe-5766-a1f3-4065b923074a")]
public class PetPandaPeriodDeliveryPlugIn : CashShopPeriodPetDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(80, 13);
}

/// <summary>The Pet Skeleton (13/123) of the Season 19 shop, for its period.</summary>
[PlugIn]
[Display(Name = "Cash Shop: Pet Skeleton", Description = "Puts the Pet Skeleton of the Season 19 shop into the inventory until its period ends.")]
[Guid("e676a779-95e1-59a8-99ab-8fca5a12d397")]
public class PetSkeletonPeriodDeliveryPlugIn : CashShopPeriodPetDeliveryPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(123, 13);
}
