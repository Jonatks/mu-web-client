// <copyright file="S19Gremory.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Season19;

using System.Runtime.InteropServices;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Administration;
using MUnique.OpenMU.GameLogic.MiniGames;
using MUnique.OpenMU.GameLogic.Modules;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands.Arguments;
using MUnique.OpenMU.GameLogic.Views;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.GameLogic.Views.Modules;
using MUnique.OpenMU.Interfaces;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.Persistence.EntityFramework;
using MUnique.OpenMU.PlugIns;
using Npgsql;

/// <summary>One entry of the Gremory Case: where it came from, the item as the 12 bytes of the classic item and the seconds it has left.</summary>
/// <param name="Id">The entry.</param>
/// <param name="Source">The source (the type of GremoryCase.xml).</param>
/// <param name="Item">The item, 12 bytes.</param>
/// <param name="SecondsLeft">The seconds until it is lost.</param>
public readonly record struct S19GremoryEntry(int Id, byte Source, byte[] Item, int SecondsLeft);

/// <summary>
/// The Gremory Case of each character, in <c>mu_plugins.gremory</c>: the rewards of the events wait there until their time (GremoryCase.xml) is over.
/// The item is kept as the 12 bytes of the classic item; every change is one statement, so a reward is claimed once.
/// </summary>
public sealed class S19GremoryStore
{
    /// <summary>The most entries a character keeps; one more goes to the inventory as before.</summary>
    public const int Limit = 50;

    private const string CreateSql = """
        CREATE SCHEMA IF NOT EXISTS mu_plugins;
        CREATE TABLE IF NOT EXISTS mu_plugins.gremory (
            id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            character_id uuid NOT NULL,
            source smallint NOT NULL,
            item bytea NOT NULL,
            expires_at timestamptz NOT NULL);
        CREATE INDEX IF NOT EXISTS gremory_character ON mu_plugins.gremory (character_id);
        """;

    private string? _connectionString;

    private Task? _created;

    private S19GremoryStore()
    {
    }

    /// <summary>Gets the instance.</summary>
    public static S19GremoryStore Instance { get; } = new();

    private string ConnectionString => this._connectionString ??=
        new ConfigFileDatabaseConnectionStringProvider().GetConnectionSetting(typeof(EntityDataContext)).ConnectionString
        ?? throw new InvalidOperationException("OpenMU has no admin connection string.");

    /// <summary>Adds an entry that is lost after the given seconds; false when the character already has <see cref="Limit"/>.</summary>
    public async ValueTask<bool> AddAsync(Guid character, byte source, byte[] item, int seconds)
    {
        await using var command = await this.CommandAsync("""
            INSERT INTO mu_plugins.gremory (character_id, source, item, expires_at)
            SELECT @c, @s, @i, now() + make_interval(secs => @t::double precision)
            WHERE (SELECT count(*) FROM mu_plugins.gremory WHERE character_id = @c AND expires_at > now()) < @limit
            RETURNING id
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        command.Parameters.AddWithValue("s", (short)source);
        command.Parameters.AddWithValue("i", item);
        command.Parameters.AddWithValue("t", seconds);
        command.Parameters.AddWithValue("limit", Limit);
        return await command.ExecuteScalarAsync().ConfigureAwait(false) is not null;
    }

    /// <summary>Lists the entries that have not expired (the expired ones are deleted), the nearest to expire first.</summary>
    public async ValueTask<List<S19GremoryEntry>> ListAsync(Guid character)
    {
        await using var command = await this.CommandAsync("""
            WITH gone AS (DELETE FROM mu_plugins.gremory WHERE character_id = @c AND expires_at <= now())
            SELECT id, source, item, extract(epoch FROM expires_at - now())::int
            FROM mu_plugins.gremory WHERE character_id = @c AND expires_at > now() ORDER BY expires_at, id
            """).ConfigureAwait(false);
        command.Parameters.AddWithValue("c", character);
        var list = new List<S19GremoryEntry>();
        await using var reader = await command.ExecuteReaderAsync().ConfigureAwait(false);
        while (await reader.ReadAsync().ConfigureAwait(false))
        {
            list.Add(new S19GremoryEntry(reader.GetInt32(0), (byte)reader.GetInt16(1), (byte[])reader[2], reader.GetInt32(3)));
        }

        return list;
    }

    /// <summary>Gets one entry that has not expired.</summary>
    public async ValueTask<S19GremoryEntry?> GetAsync(Guid character, int id)
        => (await this.ListAsync(character).ConfigureAwait(false)).Cast<S19GremoryEntry?>().FirstOrDefault(e => e!.Value.Id == id);

    /// <summary>Takes an entry out when it is the character's and has not expired; false when somebody took it first.</summary>
    public async ValueTask<bool> TakeAsync(Guid character, int id)
    {
        await using var command = await this.CommandAsync(
            "DELETE FROM mu_plugins.gremory WHERE id = @id AND character_id = @c AND expires_at > now() RETURNING id").ConfigureAwait(false);
        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("c", character);
        return await command.ExecuteScalarAsync().ConfigureAwait(false) is not null;
    }

    private async ValueTask<NpgsqlCommand> CommandAsync(string sql)
    {
        await (this._created ??= this.CreateAsync()).ConfigureAwait(false);
        var connection = new NpgsqlConnection(this.ConnectionString);
        await connection.OpenAsync().ConfigureAwait(false);
        return new NpgsqlCommand(sql, connection);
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
/// The Gremory Case of the Season 19 for the client module <c>gremory</c>; the rewards of the mini games land here through the fork's
/// <see cref="MiniGameHooks.RewardItem"/>. Payloads from the client: <c>0</c> asks for the list, <c>1, id (4, little endian)</c> claims an entry.
/// Answers: <c>0, count (2), then per entry id (4), source, seconds left (4), item (12 bytes)</c>; <c>1, result, id (4)</c> with result
/// 0 claimed, 1 inventory full, 2 not found or expired; <c>2</c> a reward arrived (the client asks for the list again).
/// </summary>
[PlugIn]
[Display(Name = "Season 19 Gremory Case", Description = "The Gremory Case of the Season 19: the rewards of the events wait there (client module gremory).")]
[Guid("e7a1b3c9-52d4-4f68-8b0e-a9c35d71f2b4")]
public class S19Gremory : IModulePacketPlugIn
{
    /// <summary>The source of an entry a game master gives (GremoryCase.xml, type 100).</summary>
    public const byte GmGift = 100;

    private const string ModuleId = "gremory";

    private const int ItemBytes = 12;

    /// <summary>Seconds an entry waits per source, from GremoryCase.xml (RewardExpiryTime, General).</summary>
    private static readonly Dictionary<byte, int> Seconds = new()
    {
        [1] = 3600, [2] = 3600, [3] = 3600, [4] = 3600, [12] = 3600, [13] = 3600, [14] = 3600, [16] = 86400, [17] = 432000, [18] = 3600, [GmGift] = 86400,
    };

    /// <summary>Initializes a new instance of the <see cref="S19Gremory"/> class; it fills the reward hook of the fork.</summary>
    public S19Gremory() => MiniGameHooks.RewardItem = StoreRewardAsync;

    /// <inheritdoc />
    public string Key => ModuleId;

    /// <summary>Puts an item into the case of the player; false when it can't (more than <see cref="S19GremoryStore.Limit"/> entries, or an item the 12 bytes don't hold).</summary>
    public static async ValueTask<bool> StoreAsync(Player player, Item item, byte source)
    {
        if (player.SelectedCharacter is not { } character || !TryPack(item, out var raw))
        {
            return false;
        }

        if (!await S19GremoryStore.Instance.AddAsync(character.Id, source, raw, Seconds.GetValueOrDefault(source, 3600)).ConfigureAwait(false))
        {
            return false;
        }

        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, new byte[] { 2 })).ConfigureAwait(false);
        await S19Ruud.SayAsync(player, "A reward arrived in your Gremory Case.").ConfigureAwait(false);
        return true;
    }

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
                await this.ListAsync(player, character).ConfigureAwait(false);
                break;
            case 1 when payload.Length >= 5:
                await this.ClaimAsync(player, character, BitConverter.ToInt32(payload.Span.Slice(1, 4))).ConfigureAwait(false);
                break;
        }
    }

    private static ValueTask<bool> StoreRewardAsync(Player player, Item item, MiniGameDefinition game)
        => StoreAsync(player, item, game.Type switch
        {
            MiniGameType.ChaosCastle => 1,
            MiniGameType.BloodCastle => 2,
            MiniGameType.IllusionTemple => 3,
            MiniGameType.Doppelganger => 4,
            MiniGameType.DevilSquare => 13,
            MiniGameType.ImperialGuardian => 14,
            _ => 17,
        });

    /// <summary>The 12 bytes of the classic item (the layout of the OpenMU item serializer); false for what they can't hold: sockets, ancient sets, wing options, trained pets.</summary>
    private static bool TryPack(Item item, out byte[] raw)
    {
        raw = new byte[ItemBytes];
        if (item.Definition is not { } definition
            || item.SocketCount > 0
            || item.ItemSetGroups.Any(s => s.AncientSetDiscriminator != 0)
            || (definition.Group == 13 && definition.Number is 4 or 5)
            || item.ItemOptions.Any(l => l.ItemOption?.OptionType is null || (l.ItemOption.OptionType != ItemOptionTypes.Luck
                && l.ItemOption.OptionType != ItemOptionTypes.Option && l.ItemOption.OptionType != ItemOptionTypes.Excellent)))
        {
            return false;
        }

        var number = definition.Number;
        var optionLevel = item.ItemOptions.FirstOrDefault(l => l.ItemOption!.OptionType == ItemOptionTypes.Option)?.Level ?? 0;
        var excellent = item.ItemOptions.Where(l => l.ItemOption!.OptionType == ItemOptionTypes.Excellent).Aggregate(0, (bits, l) => bits | (1 << (l.ItemOption!.Number - 1)));
        raw[0] = (byte)number;
        raw[1] = (byte)(((item.Level << 3) & 0x78) | (item.HasSkill ? 0x80 : 0) | (item.ItemOptions.Any(l => l.ItemOption!.OptionType == ItemOptionTypes.Luck) ? 4 : 0) | (optionLevel & 3));
        raw[2] = (byte)Math.Clamp(item.Durability, 0, 255);
        raw[3] = (byte)((excellent & 0x3f) | (optionLevel > 3 ? 0x40 : 0) | ((number & 0x100) != 0 ? 0x80 : 0));
        raw[5] = (byte)(definition.Group << 4);
        Array.Fill(raw, (byte)0xff, 7, 5);
        return true;
    }

    /// <summary>Makes the item of an entry again (the inverse of <see cref="TryPack"/>); null when the server no longer has its definition.</summary>
    private static Item? Build(Player player, byte[] raw)
    {
        var group = raw[5] >> 4;
        var number = raw[0] | ((raw[3] & 0x80) << 1);
        if (player.GameContext.Configuration.Items.FirstOrDefault(d => d.Group == group && d.Number == number) is not { } definition)
        {
            return null;
        }

        var item = new TemporaryItem
        {
            Definition = definition,
            Level = (byte)((raw[1] & 0x78) >> 3),
            HasSkill = (raw[1] & 0x80) != 0,
            Durability = raw[2],
        };

        var options = definition.PossibleItemOptions.SelectMany(o => o.PossibleOptions).ToList();
        if ((raw[1] & 4) != 0 && options.FirstOrDefault(o => o.OptionType == ItemOptionTypes.Luck) is { } luck)
        {
            item.ItemOptions.Add(new ItemOptionLink { ItemOption = luck });
        }

        var optionLevel = (raw[1] & 3) | ((raw[3] & 0x40) != 0 ? 4 : 0);
        if (optionLevel > 0 && options.FirstOrDefault(o => o.OptionType == ItemOptionTypes.Option) is { } option)
        {
            item.ItemOptions.Add(new ItemOptionLink { ItemOption = option, Level = optionLevel });
        }

        foreach (var excellent in options.Where(o => o.OptionType == ItemOptionTypes.Excellent && (raw[3] & (1 << (o.Number - 1)) & 0x3f) != 0))
        {
            item.ItemOptions.Add(new ItemOptionLink { ItemOption = excellent });
        }

        return item;
    }

    private async ValueTask ListAsync(Player player, Character character)
    {
        var entries = await S19GremoryStore.Instance.ListAsync(character.Id).ConfigureAwait(false);
        var bytes = new List<byte> { 0, (byte)entries.Count, (byte)(entries.Count >> 8) };
        foreach (var e in entries)
        {
            bytes.AddRange(BitConverter.GetBytes(e.Id));
            bytes.Add(e.Source);
            bytes.AddRange(BitConverter.GetBytes(e.SecondsLeft));
            bytes.AddRange(e.Item);
        }

        var payload = bytes.ToArray();
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(ModuleId, payload)).ConfigureAwait(false);
    }

    private async ValueTask ClaimAsync(Player player, Character character, int id)
    {
        var store = S19GremoryStore.Instance;
        byte result = 2;
        if (await store.GetAsync(character.Id, id).ConfigureAwait(false) is { } entry
            && Build(player, entry.Item) is { } item
            && player.Inventory is { } inventory)
        {
            if (inventory.CheckInvSpace(item) is not { } slot)
            {
                result = 1;
            }
            else if (await store.TakeAsync(character.Id, id).ConfigureAwait(false))
            {
                if (await inventory.AddItemAsync(slot, item).ConfigureAwait(false) && inventory.GetItem(slot) is { } added)
                {
                    await player.InvokeViewPlugInAsync<IItemAppearPlugIn>(v => v.ItemAppearAsync(added)).ConfigureAwait(false);
                    result = 0;
                }
                else
                {
                    await store.AddAsync(character.Id, entry.Source, entry.Item, Math.Max(entry.SecondsLeft, 1)).ConfigureAwait(false);
                    result = 1;
                }
            }
        }

        byte[] reply = [1, result, .. BitConverter.GetBytes(id)];
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(v => v.SendModulePacketAsync(ModuleId, reply)).ConfigureAwait(false);
    }
}

/// <summary>The command of a game master that puts an item into its own Gremory Case, to try the case: <c>/gremory group number [lvl] [ex] [sk] [lu] [opt]</c>.</summary>
[PlugIn]
[Display(Name = "Gremory gift command", Description = "A game master gives itself an item through the Gremory Case.")]
[Guid("3b8d5f26-a7e0-4c19-b6f4-0d92c7e15a38")]
[ChatCommandHelp(Command, typeof(ItemChatCommandArgs), CharacterStatus.GameMaster)]
public class S19GremoryGiftCommand : ChatCommandPlugInBase<ItemChatCommandArgs>
{
    private const string Command = "/gremory";

    /// <inheritdoc />
    public override string Key => Command;

    /// <inheritdoc />
    public override CharacterStatus MinCharacterStatusRequirement => CharacterStatus.GameMaster;

    /// <inheritdoc />
    protected override async ValueTask DoHandleCommandAsync(Player gameMaster, ItemChatCommandArgs arguments)
    {
        if (gameMaster.GameContext.Configuration.Items.FirstOrDefault(d => d.Group == arguments.Group && d.Number == arguments.Number) is not { } definition)
        {
            await S19Ruud.SayAsync(gameMaster, $"No item {arguments.Group}/{arguments.Number}.").ConfigureAwait(false);
            return;
        }

        var item = GameMasterItemFactory.CreateItem(definition, new ItemSpecification(arguments.Group, arguments.Number, arguments.Level, arguments.Skill, arguments.Luck, arguments.Opt, arguments.ExcellentNumber, arguments.Ancient, arguments.AncientBonusLevel));
        if (!await S19Gremory.StoreAsync(gameMaster, item, S19Gremory.GmGift).ConfigureAwait(false))
        {
            await S19Ruud.SayAsync(gameMaster, "The Gremory Case can't take that item (it is full or the item has sockets or an ancient set).").ConfigureAwait(false);
        }
    }
}
