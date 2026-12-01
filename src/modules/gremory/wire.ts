/**
 * The Season 19 Gremory Case, on module id `gremory`: the server half is `S19Gremory.cs` (openmu/plugins). Out: `0` asks for the
 * list, `1, id (4, little endian)` claims an entry. In: `0, count (2)` then per entry `id (4), source, seconds left (4), item (12)`
 * (the 12 bytes of a classic item), `1, result, id (4)` with result 0 claimed, 1 inventory full, 2 not found or expired, and `2`
 * when a reward arrived (ask for the list again).
 */
export type GremoryEntry = { id: number; source: number; seconds: number; item: Uint8Array };

export const CLAIM_OK = 0;
export const CLAIM_FULL = 1;

const ENTRY_BYTES = 21;

export const askList = (): Uint8Array => Uint8Array.of(0);
export const claimRequest = (id: number): Uint8Array => Uint8Array.of(1, id & 0xff, (id >> 8) & 0xff, (id >> 16) & 0xff, (id >>> 24) & 0xff);

const u32 = (b: Uint8Array, at: number): number => (b[at] | (b[at + 1] << 8) | (b[at + 2] << 16) | (b[at + 3] << 24)) >>> 0;

/** The entries of a `0` answer. */
export function decodeList(payload: Uint8Array): GremoryEntry[] {
  const count = payload[1] | (payload[2] << 8);
  const entries: GremoryEntry[] = [];
  for (let i = 0, at = 3; i < count && at + ENTRY_BYTES <= payload.length; i++, at += ENTRY_BYTES) {
    entries.push({ id: u32(payload, at), source: payload[at + 4], seconds: u32(payload, at + 5), item: payload.slice(at + 9, at + 21) });
  }
  return entries;
}

/** The result and entry of a `1` answer. */
export const decodeClaim = (payload: Uint8Array): { result: number; id: number } => ({ result: payload[1], id: u32(payload, 2) });

/** The time left as the case shows it: days and hours, hours and minutes, or minutes. */
export function timeLeft(seconds: number): string {
  const minutes = Math.max(0, Math.ceil(seconds / 60));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  return `${minutes}m`;
}
