import "server-only";
import { profileSlug, type ProfileRef } from "@/lib/wrapped/input";
import { sampleLibrary } from "@/lib/wrapped/sample";
import type { LibraryResult, SteamGame } from "@/lib/wrapped/types";

const API = "https://api.steampowered.com";
// Libraries change slowly; an hour keeps shared links cheap to open.
const REVALIDATE_SECONDS = 3600;

class SteamUnavailable extends Error {}

// Every Steam request for one profile shares this cache tag, so a fresh
// lookup (after changing privacy settings, say) can expire them together.
export function steamCacheTag(ref: ProfileRef) {
  return `steam:${profileSlug(ref)}`;
}

async function steamGet<T>(
  tag: string,
  path: string,
  params: Record<string, string>,
) {
  const key = process.env.STEAM_API_KEY;
  if (!key) throw new SteamUnavailable("STEAM_API_KEY is not set");
  const url = new URL(path, API);
  url.search = new URLSearchParams({
    key,
    format: "json",
    ...params,
  }).toString();
  const response = await fetch(url, {
    next: { revalidate: REVALIDATE_SECONDS, tags: [tag] },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok)
    throw new SteamUnavailable(`Steam answered ${response.status}`);
  return (await response.json()) as T;
}

async function resolveSteamId(ref: ProfileRef) {
  if (ref.kind === "id64") return ref.value;
  const data = await steamGet<{
    response?: { success?: number; steamid?: string };
  }>(steamCacheTag(ref), "/ISteamUser/ResolveVanityURL/v1/", {
    vanityurl: ref.value,
  });
  return data.response?.success === 1 ? (data.response.steamid ?? null) : null;
}

type OwnedGamesResponse = {
  response?: {
    games?: {
      appid: number;
      name?: string;
      playtime_forever?: number;
      playtime_2weeks?: number;
      rtime_last_played?: number;
    }[];
  };
};

type SummariesResponse = {
  response?: {
    players?: {
      personaname?: string;
      avatarfull?: string;
      profileurl?: string;
    }[];
  };
};

// Reads a public Steam library. Only public data is used: game details must
// be set to public on the profile, and nothing is stored.
export async function loadLibrary(
  ref: ProfileRef | "sample",
): Promise<LibraryResult> {
  if (ref === "sample") return { ok: true, library: sampleLibrary };
  try {
    const steamId = await resolveSteamId(ref);
    if (!steamId) return { ok: false, reason: "not_found" };

    const tag = steamCacheTag(ref);
    const [summaries, owned] = await Promise.all([
      steamGet<SummariesResponse>(tag, "/ISteamUser/GetPlayerSummaries/v2/", {
        steamids: steamId,
      }),
      steamGet<OwnedGamesResponse>(tag, "/IPlayerService/GetOwnedGames/v1/", {
        steamid: steamId,
        include_appinfo: "1",
        include_played_free_games: "1",
      }),
    ]);

    const player = summaries.response?.players?.[0];
    if (!player) return { ok: false, reason: "not_found" };

    const raw = owned.response?.games;
    // Steam leaves the list out when game details are private.
    if (!raw) return { ok: false, reason: "private" };

    const games: SteamGame[] = raw.map((game) => ({
      appid: game.appid,
      name: game.name ?? `App ${game.appid}`,
      minutes: game.playtime_forever ?? 0,
      minutes2w: game.playtime_2weeks ?? 0,
      lastPlayed: game.rtime_last_played ?? 0,
    }));
    // "Always keep my total playtime private" zeroes every playtime.
    if (games.length > 0 && games.every((game) => game.minutes === 0)) {
      return { ok: false, reason: "hidden_playtime" };
    }
    if (games.length === 0) return { ok: false, reason: "empty" };

    return {
      ok: true,
      library: {
        steamId,
        persona: player.personaname ?? "Mystery gamer",
        avatar: player.avatarfull ?? null,
        games,
      },
    };
  } catch (error) {
    console.error("Steam lookup failed", error);
    return { ok: false, reason: "unavailable" };
  }
}
