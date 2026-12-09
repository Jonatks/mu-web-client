// <copyright file="OwnedCommand.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Season19;

using Npgsql;

/// <summary>
/// A command that owns its connection: disposing it returns the connection to the pool.
/// A plain NpgsqlCommand leaves its connection open, which drained the pool OpenMU itself saves with.
/// </summary>
internal sealed class OwnedCommand : NpgsqlCommand
{
    private readonly NpgsqlConnection _owned;

    private OwnedCommand(string sql, NpgsqlConnection connection)
        : base(sql, connection)
    {
        this._owned = connection;
    }

    /// <summary>Opens a connection and returns a command on it that closes it when disposed.</summary>
    /// <param name="connectionString">The connection string.</param>
    /// <param name="sql">The command text.</param>
    /// <returns>The command.</returns>
    public static async ValueTask<NpgsqlCommand> OpenAsync(string connectionString, string sql)
    {
        var connection = new NpgsqlConnection(connectionString);
        try
        {
            await connection.OpenAsync().ConfigureAwait(false);
            return new OwnedCommand(sql, connection);
        }
        catch
        {
            await connection.DisposeAsync().ConfigureAwait(false);
            throw;
        }
    }

    /// <inheritdoc />
    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync().ConfigureAwait(false);
        await this._owned.DisposeAsync().ConfigureAwait(false);
    }

    /// <inheritdoc />
    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing)
        {
            this._owned.Dispose();
        }
    }
}
