// <copyright file="MajesticTreeRequestHandlerPlugIn.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameServer.MessageHandler.Majestic;

using System.Runtime.InteropServices;
using MUnique.OpenMU.GameLogic;
using MUnique.OpenMU.GameLogic.Majestic;
using MUnique.OpenMU.GameLogic.Views.Majestic;
using MUnique.OpenMU.GameServer.MessageHandler.Marketplace;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// Spends Majestic points on a node of the skill tree (C1 06 E7 12 section id) and answers with the tree and the
/// <c>MajesticStatus</c>.
/// </summary>
[PlugIn]
[Display(Name = "Majestic Tree Request Handler", Description = "Spends Majestic points on a node of the Season 19 skill tree.")]
[Guid("b4c27e91-5d38-4a6f-8e10-3f9a2c7d6b85")]
[BelongsToGroup(MarketplaceGroupHandler.GroupKey)]
internal class MajesticTreeRequestHandlerPlugIn : ISubPacketHandlerPlugIn
{
    /// <inheritdoc />
    public bool IsEncryptionExpected => false;

    /// <inheritdoc />
    public byte Key => 0x12;

    /// <inheritdoc />
    public async ValueTask HandlePacketAsync(Player player, Memory<byte> packet)
    {
        if (packet.Length < 6 || player.PlayerState.CurrentState != PlayerState.EnteredWorld
            || await MajesticExperiencePlugIn.GetAsync(player).ConfigureAwait(false) is not { } progress)
        {
            return;
        }

        if (MajesticSkills.Spend(player, progress, packet.Span[4], packet.Span[5]))
        {
            await MajesticStore.Instance.SaveAsync(progress).ConfigureAwait(false);
            progress.SavedAt = DateTime.UtcNow;
        }

        await player.InvokeViewPlugInAsync<IMajesticViewPlugIn>(p => p.SendMajesticTreeAsync(progress)).ConfigureAwait(false);
        await player.InvokeViewPlugInAsync<IMajesticViewPlugIn>(p => p.SendMajesticAsync(progress, false)).ConfigureAwait(false);
    }
}
