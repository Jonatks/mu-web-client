// <copyright file="PeriodItemsViewPlugIn.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameServer.RemoteView.CashShop;

using System.Buffers.Binary;
using System.Reflection;
using System.Runtime.InteropServices;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Views.CashShop;
using MUnique.OpenMU.Network;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// Sends the end of the period items (PMSG_PERIODITEMEX_ITEMCOUNT D2 11 and PMSG_PERIODITEMEX_ITEMLIST D2 12 of the
/// original client, WSclient.h): <c>C1 05 D2 11 count</c>, then per item <c>C1 0C D2 12 code(2) slot(2) end(4)</c>,
/// little endian, the end as Unix seconds. OpenMU's packet definitions have neither.
/// </summary>
[PlugIn]
[Display(Name = "Period Items", Description = "Tells the client when its period items of the Season 19 shop end (D2 11, D2 12).")]
[Guid("c2d8f4a6-1b73-4e59-8a0d-6f3e9b1c7a24")]
public class PeriodItemsViewPlugIn : IPeriodItemsViewPlugIn
{
    private const int ItemsPerGroup = 512;

    /// <summary>`RemotePlayer.Connection` is internal to OpenMU; a plugin outside it reads it once by reflection.</summary>
    private static readonly PropertyInfo ConnectionProperty =
        typeof(RemotePlayer).GetProperty("Connection", BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public)
        ?? throw new MissingMemberException(nameof(RemotePlayer), "Connection");

    private readonly RemotePlayer _player;

    public PeriodItemsViewPlugIn(RemotePlayer player) => this._player = player;

    /// <inheritdoc />
    public async ValueTask ShowPeriodItemsAsync(IReadOnlyList<(Item Item, DateTime EndsAt)> ends)
    {
        if (ConnectionProperty.GetValue(this._player) is not IConnection connection || ends.Count == 0 || ends.Count > byte.MaxValue)
        {
            return;
        }

        int Count()
        {
            var span = connection.Output.GetSpan(5)[..5];
            span[0] = 0xC1;
            span[1] = 5;
            span[2] = 0xD2;
            span[3] = 0x11;
            span[4] = (byte)ends.Count;
            return 5;
        }

        await connection.SendAsync(Count).ConfigureAwait(false);
        foreach (var (item, endsAt) in ends)
        {
            if (item.Definition is not { } definition)
            {
                continue;
            }

            int Entry()
            {
                var span = connection.Output.GetSpan(12)[..12];
                span[0] = 0xC1;
                span[1] = 12;
                span[2] = 0xD2;
                span[3] = 0x12;
                BinaryPrimitives.WriteUInt16LittleEndian(span[4..], (ushort)((definition.Group * ItemsPerGroup) + definition.Number));
                BinaryPrimitives.WriteUInt16LittleEndian(span[6..], item.ItemSlot);
                BinaryPrimitives.WriteInt32LittleEndian(span[8..], (int)new DateTimeOffset(DateTime.SpecifyKind(endsAt, DateTimeKind.Utc)).ToUnixTimeSeconds());
                return 12;
            }

            await connection.SendAsync(Entry).ConfigureAwait(false);
        }
    }
}
