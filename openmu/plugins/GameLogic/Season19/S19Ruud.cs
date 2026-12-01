// <copyright file="S19Ruud.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Season19;

using System.Runtime.InteropServices;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Modules;
using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.GameLogic.Views.Modules;
using MUnique.OpenMU.Interfaces;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.Persistence.EntityFramework;
using MUnique.OpenMU.PlugIns;
using Npgsql;

/// <summary>
/// The Ruud of each character, in <c>mu_plugins.ruud</c>. The Season 19 currency has no place in OpenMU's entities, so
/// it lives in its own table and every change is one atomic statement.
/// </summary>
public sealed class S19RuudStore
{
    /// <summary>The most a character can hold (the client reads it as an unsigned 32-bit number).</summary>
    public const long Maximum = uint.MaxValue;

    private const string CreateSql = """
        CREATE SCHEMA IF NOT EXISTS mu_plugins;
        CREATE TABLE IF NOT EXISTS mu_plugins.ruud (
            character_id uuid PRIMARY KEY,
            amount bigint NOT NULL DEFAULT 0 CHECK (amount >= 0));
        """;

    private string? _connectionString;

    private Task? _created;

    private S19RuudStore()
    {
    }

    /// <summary>Gets the instance.</summary>
    public static S19RuudStore Instance { get; } = new();

    private string ConnectionString => this._connectionString ??=
        new ConfigFileDatabaseConnectionStringProvider().GetConnectionSetting(typeof(EntityDataContext)).ConnectionString
        ?? throw new InvalidOperationException("OpenMU has no admin connection string.");

    /// <summary>Gets the Ruud of a character.</summary>
    public async ValueTask<long> GetAsync(Guid character)
        => await this.RunAsync("SELECT amount FROM mu_plugins.ruud WHERE character_id = @c", character, null).ConfigureAwait(false) ?? 0;

    /// <summary>Adds Ruud (up to <see cref="Maximum"/>) and returns what the character has now.</summary>
    public async ValueTask<long> AddAsync(Guid character, long amount)
        => await this.RunAsync(
            "INSERT INTO mu_plugins.ruud (character_id, amount) VALUES (@c, LEAST(@a, @max)) ON CONFLICT (character_id) DO UPDATE SET amount = LEAST(mu_plugins.ruud.amount + @a, @max) RETURNING amount",
            character,
            amount).ConfigureAwait(false) ?? 0;

    /// <summary>Takes Ruud when the character has enough; returns what is left, or null when it does not.</summary>
    public ValueTask<long?> SpendAsync(Guid character, long amount)
        => this.RunAsync("UPDATE mu_plugins.ruud SET amount = amount - @a WHERE character_id = @c AND amount >= @a RETURNING amount", character, amount);

    private async ValueTask<long?> RunAsync(string sql, Guid character, long? amount)
    {
        await (this._created ??= this.CreateAsync()).ConfigureAwait(false);
        await using var connection = new NpgsqlConnection(this.ConnectionString);
        await connection.OpenAsync().ConfigureAwait(false);
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("c", character);
        if (amount is not null)
        {
            command.Parameters.AddWithValue("a", amount.Value);
        }

        if (sql.Contains("@max", StringComparison.Ordinal))
        {
            command.Parameters.AddWithValue("max", Maximum);
        }

        return await command.ExecuteScalarAsync().ConfigureAwait(false) as long?;
    }

    private async Task CreateAsync()
    {
        try
        {
            await using var connection = new NpgsqlConnection(this.ConnectionString);
            await connection.OpenAsync().ConfigureAwait(false);
            await using var command = new NpgsqlCommand(CreateSql, connection);
            await command.ExecuteNonQueryAsync().ConfigureAwait(false);
        }
        catch
        {
            this._created = null;
            throw;
        }
    }
}

/// <summary>
/// The Ruud of the Season 19 for the client module <c>ruud</c>. Payloads from the client: <c>0</c> asks for the balance;
/// <c>1</c> asks for the shop of its class; <c>2, index (2, little endian)</c> buys a product (the index is the
/// product's place in <see cref="S19RuudCatalog.Products"/>). Answers: <c>0, balance (4)</c> (also sent after any change);
/// <c>1, count (2), then per product index (2), group, number (2), price (4), skill</c>; <c>2, result, balance (4)</c>
/// with result 0 bought, 1 not enough Ruud, 2 inventory full, 3 not possible.
/// </summary>
[PlugIn]
[Display(Name = "Season 19 Ruud", Description = "The Ruud wallet and the Ruud shop of the Season 19 (client module ruud).")]
[Guid("c4d2a7f1-6b38-4e95-a0d3-71f8e2b94c06")]
public class S19Ruud : IModulePacketPlugIn
{
    private const string ModuleId = "ruud";

    /// <summary>The class family (index of the class in the Ruud shop) per OpenMU class number.</summary>
    private static readonly Dictionary<byte, byte> Families = new()
    {
        [0] = 0, [2] = 0, [3] = 0, [4] = 1, [6] = 1, [7] = 1, [8] = 2, [10] = 2, [11] = 2, [12] = 3, [13] = 3,
        [16] = 4, [17] = 4, [20] = 5, [22] = 5, [23] = 5, [24] = 6, [25] = 6,
    };

    /// <inheritdoc />
    public string Key => ModuleId;

    /// <summary>Tells the client its balance.</summary>
    public static ValueTask TellAsync(Player player, long balance)
    {
        byte[] payload = [0, .. Number(balance)];
        return player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, payload));
    }

    /// <summary>Tells the player something, in blue.</summary>
    public static ValueTask SayAsync(Player player, string text)
        => player.InvokeViewPlugInAsync<IShowMessagePlugIn>(p => p.ShowMessageAsync(text, MessageType.BlueNormal));

    /// <inheritdoc />
    public async ValueTask HandlePacketAsync(Player player, ReadOnlyMemory<byte> payload)
    {
        if (payload.Length == 0 || player.SelectedCharacter is not { } character || player.PlayerState.CurrentState != PlayerState.EnteredWorld)
        {
            return;
        }

        switch (payload.Span[0])
        {
            case 0:
                await TellAsync(player, await S19RuudStore.Instance.GetAsync(character.Id).ConfigureAwait(false)).ConfigureAwait(false);
                break;
            case 1:
                await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, Catalog(character))).ConfigureAwait(false);
                break;
            case 2 when payload.Length >= 3:
                await this.BuyAsync(player, character, payload.Span[1] | (payload.Span[2] << 8)).ConfigureAwait(false);
                break;
        }
    }

    private static byte[] Number(long value) => BitConverter.GetBytes((uint)Math.Clamp(value, 0, S19RuudStore.Maximum));

    private static bool IsFor(Character character, byte productClass)
        => productClass == 15 || (Families.TryGetValue((byte)character.CharacterClass!.Number, out var family) && family == productClass);

    private static byte[] Catalog(Character character)
    {
        var bytes = new List<byte> { 1, 0, 0 };
        var count = 0;
        for (var i = 0; i < S19RuudCatalog.Products.Length; i++)
        {
            var p = S19RuudCatalog.Products[i];
            if (!IsFor(character, p.Class))
            {
                continue;
            }

            count++;
            bytes.AddRange([(byte)i, (byte)(i >> 8), p.Group, (byte)p.Number, (byte)(p.Number >> 8), .. Number(p.Price), (byte)(p.Skill ? 1 : 0)]);
        }

        bytes[1] = (byte)count;
        bytes[2] = (byte)(count >> 8);
        return [.. bytes];
    }

    private async ValueTask BuyAsync(Player player, Character character, int index)
    {
        var store = S19RuudStore.Instance;
        byte result = 3;
        long balance;
        if (index < S19RuudCatalog.Products.Length
            && S19RuudCatalog.Products[index] is var p
            && IsFor(character, p.Class)
            && player.Inventory is { } inventory
            && player.GameContext.Configuration.Items.FirstOrDefault(d => d.Group == p.Group && d.Number == p.Number) is { } definition)
        {
            if (await store.SpendAsync(character.Id, p.Price).ConfigureAwait(false) is { } left)
            {
                var item = player.PersistenceContext.CreateNew<Item>();
                item.Definition = definition;
                item.Durability = p.Durability > 0 ? p.Durability : definition.Durability;
                item.HasSkill = p.Skill;
                if (await inventory.AddItemAsync(item).ConfigureAwait(false))
                {
                    await player.InvokeViewPlugInAsync<IItemAppearPlugIn>(v => v.ItemAppearAsync(item)).ConfigureAwait(false);
                    result = 0;
                    balance = left;
                }
                else
                {
                    await player.PersistenceContext.DeleteAsync(item).ConfigureAwait(false);
                    balance = await store.AddAsync(character.Id, p.Price).ConfigureAwait(false);
                    result = 2;
                }
            }
            else
            {
                result = 1;
                balance = await store.GetAsync(character.Id).ConfigureAwait(false);
            }
        }
        else
        {
            balance = await store.GetAsync(character.Id).ConfigureAwait(false);
        }

        byte[] reply = [2, result, .. Number(balance)];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(v => v.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }
}

/// <summary>A Ruud box of the Season 19: using it adds its Ruud to the character (the boxes are in <see cref="S19RuudCatalog.Boxes"/>).</summary>
public abstract class S19RuudBoxConsumeHandler : BaseConsumeHandlerPlugIn
{
    /// <summary>Gets the Ruud the box gives.</summary>
    protected abstract int Amount { get; }

    /// <inheritdoc />
    public override async ValueTask<bool> ConsumeItemAsync(Player player, Item item, Item? targetItem, FruitUsage fruitUsage)
    {
        if (!this.CheckPreconditions(player, item) || player.SelectedCharacter is not { } character)
        {
            return false;
        }

        var balance = await S19RuudStore.Instance.AddAsync(character.Id, this.Amount).ConfigureAwait(false);
        await this.ConsumeSourceItemAsync(player, item).ConfigureAwait(false);
        await S19Ruud.TellAsync(player, balance).ConfigureAwait(false);
        await S19Ruud.SayAsync(player, $"You received {this.Amount} Ruud.").ConfigureAwait(false);
        return true;
    }
}
