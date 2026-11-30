// <copyright file="CashShopBuffStore.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.CashShop;

using MUnique.OpenMU.Persistence.EntityFramework;
using Npgsql;

/// <summary>
/// The buffs of the in-game shop's period items each character has running: <c>mu_plugins.cash_buffs</c> (effect number
/// and when it ends), so a buff of days lasts through logouts and restarts, as in Season 19.
/// </summary>
public sealed class CashShopBuffStore
{
    private const string CreateSql = """
        CREATE SCHEMA IF NOT EXISTS mu_plugins;
        CREATE TABLE IF NOT EXISTS mu_plugins.cash_buffs (
            character_id uuid NOT NULL,
            effect smallint NOT NULL,
            expires_at timestamptz NOT NULL,
            PRIMARY KEY (character_id, effect));
        """;

    private string? _connectionString;

    private Task? _created;

    private CashShopBuffStore()
    {
    }

    /// <summary>Gets the instance.</summary>
    public static CashShopBuffStore Instance { get; } = new();

    private string ConnectionString => this._connectionString ??=
        new ConfigFileDatabaseConnectionStringProvider().GetConnectionSetting(typeof(EntityDataContext)).ConnectionString
        ?? throw new InvalidOperationException("OpenMU has no admin connection string.");

    /// <summary>The running buffs of a character: effect number and end, the ended ones removed.</summary>
    public async ValueTask<IReadOnlyList<(short Effect, DateTime ExpiresAt)>> ActiveAsync(Guid characterId)
    {
        await (this._created ??= this.ExecuteAsync(CreateSql, null)).ConfigureAwait(false);
        await using var connection = new NpgsqlConnection(this.ConnectionString);
        await connection.OpenAsync().ConfigureAwait(false);
        await using (var delete = new NpgsqlCommand("DELETE FROM mu_plugins.cash_buffs WHERE character_id = @id AND expires_at <= now()", connection))
        {
            delete.Parameters.AddWithValue("id", characterId);
            await delete.ExecuteNonQueryAsync().ConfigureAwait(false);
        }

        await using var command = new NpgsqlCommand("SELECT effect, expires_at FROM mu_plugins.cash_buffs WHERE character_id = @id", connection);
        command.Parameters.AddWithValue("id", characterId);
        var result = new List<(short, DateTime)>();
        await using var reader = await command.ExecuteReaderAsync().ConfigureAwait(false);
        while (await reader.ReadAsync().ConfigureAwait(false))
        {
            result.Add((reader.GetInt16(0), reader.GetFieldValue<DateTime>(1)));
        }

        return result;
    }

    /// <summary>Starts (or replaces) a buff of a character.</summary>
    public async ValueTask AddAsync(Guid characterId, short effect, DateTime expiresAt)
    {
        await (this._created ??= this.ExecuteAsync(CreateSql, null)).ConfigureAwait(false);
        await this.ExecuteAsync(
            "INSERT INTO mu_plugins.cash_buffs (character_id, effect, expires_at) VALUES (@id, @effect, @end) ON CONFLICT (character_id, effect) DO UPDATE SET expires_at = @end",
            c =>
            {
                c.Parameters.AddWithValue("id", characterId);
                c.Parameters.AddWithValue("effect", effect);
                c.Parameters.AddWithValue("end", expiresAt);
            }).ConfigureAwait(false);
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
