import { makeAutoObservable } from 'mobx';
import { GensRankingRequestPacket } from '@versions/shared/packets/ClientToServerPackets';
import { GensInfoPacket } from '@versions/shared/packets/ServerToClientPackets';
import { EventBus } from '@/core/eventBus';
import { Session } from '../session';

/** `GENS_TYPE` (NewUIGensRanking.h): 1 Duprian, 2 Vanert (`GENSTYPE_BARNERT`). */
export type GensFaction = 0 | 1 | 2;

/**
 * The own character's gens, as `GensInfo` (F8 07) reports it: sent on entering the world and answering the
 * ranking request (F8 0B) the Gens window makes on opening (`OpenningProcess` -> `SendRequestGensInfo_Open`).
 */
class GensState {
  faction: GensFaction = 0;
  /** `m_szRanking`: the place in the ranking, 0 for none ("-"). */
  rankingPosition = 0;
  /** `Hero->m_byRankIndex`: the title, 1 (highest) to 14. */
  rank = 0;
  contribution = 0;
  /** Points still missing for the next title; 0 when there is none. */
  nextContribution = 0;

  constructor() {
    makeAutoObservable(this);
  }

  apply(p: { faction: number; rankingPosition: number; rank: number; contribution: number; nextContribution: number }): void {
    this.faction = (p.faction === 1 || p.faction === 2 ? p.faction : 0) as GensFaction;
    this.rankingPosition = Math.max(0, p.rankingPosition);
    this.rank = p.rank;
    this.contribution = Math.max(0, p.contribution);
    this.nextContribution = Math.max(0, p.nextContribution);
  }

  /** `SendRequestGensInfo_Open`. */
  request(): void {
    Session.sendToGS(GensRankingRequestPacket.createPacket().buffer);
  }
}

export const Gens = new GensState();

/** Listens for F8 07; installed with the social module. */
export function installGensNet(): void {
  EventBus.on('GensInfo', packet => {
    const p = new GensInfoPacket(packet);
    Gens.apply({
      faction: p.GensType,
      rankingPosition: p.RankingPosition,
      rank: p.Rank,
      contribution: p.ContributionPoints,
      nextContribution: p.NextRankContributionPoints,
    });
  });
}
