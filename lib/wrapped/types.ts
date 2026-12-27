export type SteamGame = {
  appid: number;
  name: string;
  // Lifetime playtime in minutes.
  minutes: number;
  // Playtime in the last two weeks, in minutes.
  minutes2w: number;
  // Unix seconds of the last session; 0 when Steam has none.
  lastPlayed: number;
};

export type Library = {
  steamId: string;
  persona: string;
  avatar: string | null;
  games: SteamGame[];
};

export type LookupFailure =
  "not_found" | "private" | "hidden_playtime" | "empty" | "unavailable";

export type LibraryResult =
  { ok: true; library: Library } | { ok: false; reason: LookupFailure };
