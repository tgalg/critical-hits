import type { Library, SteamGame } from "@/lib/wrapped/types";

// Everything here comes from what Steam reports per game: lifetime minutes,
// minutes in the last two weeks and the last time it was played. Steam has
// no hours per year, so year claims are only about which games were last
// played this year (a game played this year always has its last session
// this year) and never about hours spent this year. In January the wrap is
// still about last year, but a game played in December and again this month
// now shows a January date, so the window runs up to today. That can count a
// game first played in January, which the page's footnote admits.

const DAY = 24 * 60 * 60;
// A game you put 2 to 30 hours into and haven't touched in this long.
const GRAVE_MIN_MINUTES = 120;
const GRAVE_MAX_MINUTES = 30 * 60;
const GRAVE_IDLE_DAYS = 45;
const BOUNCE_MAX_MINUTES = 120;

export type Archetype = { title: string; tagline: string };

export type Wrapped = {
  year: number;
  persona: string;
  owned: number;
  neverPlayed: number;
  shamePct: number;
  shameScore: number;
  lifetimeHours: number;
  recentHours: number;
  playedThisYear: SteamGame[];
  bounced: SteamGame[];
  graves: SteamGame[];
  comfort: SteamGame | null;
  gotAway: SteamGame | null;
  pileTop: SteamGame[];
  archetype: Archetype;
  roasts: string[];
  // The single line for the share card: the most specific one we have.
  cardRoast: string;
};

// Late in the year the wrap is about this year; in January, about last year.
export function wrapYear(now: number) {
  const date = new Date(now);
  const year = date.getUTCFullYear();
  return date.getUTCMonth() === 0 ? year - 1 : year;
}

export function hours(minutes: number) {
  const value = minutes / 60;
  if (value < 10) return Math.round(value * 10) / 10;
  return Math.round(value);
}

export function formatHours(minutes: number) {
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  const value = hours(minutes);
  return `${value.toLocaleString("en-US")} hour${value === 1 ? "" : "s"}`;
}

export function monthName(unixSeconds: number) {
  return new Date(unixSeconds * 1000).toLocaleString("en-US", {
    month: "long",
    timeZone: "UTC",
  });
}

const byMinutes = (a: SteamGame, b: SteamGame) => b.minutes - a.minutes;

function pickArchetype(input: {
  shamePct: number;
  topShare: number;
  owned: number;
  bounced: number;
  graves: number;
  playedThisYear: number;
  lifetimeHours: number;
  comfort: SteamGame | null;
}): Archetype {
  if (input.playedThisYear === 0)
    return {
      title: "The Ghost",
      tagline: "Not one game launched this year. The library is a museum now.",
    };
  if (input.shamePct >= 50)
    return {
      title: "The Collector",
      tagline: "You don't play games. You adopt them and never visit.",
    };
  if (input.topShare >= 0.5 && input.comfort)
    return {
      title: "The Loyalist",
      tagline: `${input.owned} games owned. ${input.comfort.name} has ${formatHours(input.comfort.minutes)}. The rest are decor.`,
    };
  if (input.bounced >= 3 && input.bounced >= input.graves)
    return {
      title: "The Sampler",
      tagline: "Two hours in, then gone. Every single time.",
    };
  if (input.graves >= 3)
    return {
      title: "The Serial Abandoner",
      tagline: "Strong starts, no endings. A trail of save files behind you.",
    };
  if (input.lifetimeHours >= 3000)
    return {
      title: "The Lifer",
      tagline: "Your Steam hours could hold down a part-time job.",
    };
  if (input.playedThisYear <= 3)
    return {
      title: "The Hermit",
      tagline: "A whole year, a handful of games. Cosy, or stuck?",
    };
  return {
    title: "The Dabbler",
    tagline: "A bit of everything, a lot of nothing.",
  };
}

export function computeWrapped(library: Library, now: number): Wrapped {
  const year = wrapYear(now);
  const yearStart = Date.UTC(year, 0, 1) / 1000;
  const nowSeconds = now / 1000;
  const yearEnd = Math.max(Date.UTC(year + 1, 0, 1) / 1000, nowSeconds + 1);
  const games = library.games;

  const owned = games.length;
  const unplayed = games.filter((game) => game.minutes === 0);
  const neverPlayed = unplayed.length;
  const shamePct = owned ? Math.round((neverPlayed / owned) * 100) : 0;
  const totalMinutes = games.reduce((sum, game) => sum + game.minutes, 0);
  const lifetimeHours = Math.round(totalMinutes / 60);
  const recentMinutes = games.reduce((sum, game) => sum + game.minutes2w, 0);

  const playedThisYear = games
    .filter(
      (game) =>
        game.minutes > 0 &&
        game.lastPlayed >= yearStart &&
        game.lastPlayed < yearEnd,
    )
    .sort(byMinutes);
  const bounced = playedThisYear
    .filter((game) => game.minutes < BOUNCE_MAX_MINUTES)
    .sort((a, b) => a.minutes - b.minutes);
  const graves = playedThisYear
    .filter(
      (game) =>
        game.minutes >= GRAVE_MIN_MINUTES &&
        game.minutes <= GRAVE_MAX_MINUTES &&
        game.lastPlayed < nowSeconds - GRAVE_IDLE_DAYS * DAY,
    )
    .sort((a, b) => a.lastPlayed - b.lastPlayed);
  const comfort = playedThisYear[0] ?? null;
  const gotAway =
    games
      .filter(
        (game) =>
          game.lastPlayed > 0 &&
          game.lastPlayed < yearStart &&
          game.minutes >= GRAVE_MIN_MINUTES,
      )
      .sort(byMinutes)[0] ?? null;
  const topShare = comfort && totalMinutes ? comfort.minutes / totalMinutes : 0;

  // Half the share of games never launched, plus 3 points for each game
  // dropped this year, capped at 99. A joke number, explained on the page.
  const shameScore = Math.min(
    99,
    Math.round(shamePct * 0.5 + (graves.length + bounced.length) * 3),
  );

  const archetype = pickArchetype({
    shamePct,
    topShare,
    owned,
    bounced: bounced.length,
    graves: graves.length,
    playedThisYear: playedThisYear.length,
    lifetimeHours,
    comfort,
  });

  const roasts: string[] = [];
  if (neverPlayed > 0)
    roasts.push(
      `${neverPlayed} of your ${owned} games have never been launched. That's ${shamePct}% of your library just sitting there.`,
    );
  if (graves[0])
    roasts.push(
      `${graves[0].name}: ${formatHours(graves[0].minutes)} in, last seen in ${monthName(graves[0].lastPlayed)}. We'll leave the light on.`,
    );
  if (bounced[0])
    roasts.push(
      `${bounced.length === 1 ? "One game" : `${bounced.length} games`} got less than two hours of your time this year. ${bounced[0].name} got ${formatHours(bounced[0].minutes)}.`,
    );
  if (comfort && playedThisYear.length > 1)
    roasts.push(
      `You touched ${playedThisYear.length} games in ${year} and kept crawling back to ${comfort.name}.`,
    );
  if (gotAway)
    roasts.push(
      `${gotAway.name} still has your ${formatHours(gotAway.minutes)} saved from ${new Date(gotAway.lastPlayed * 1000).getUTCFullYear()}. It thinks you're coming back.`,
    );
  roasts.push(
    recentMinutes > 0
      ? `${formatHours(recentMinutes)} in the last two weeks. Happy holidays, apparently.`
      : "Zero hours in the last two weeks. Who are you, and what have you done with the gamer?",
  );

  return {
    year,
    persona: library.persona,
    owned,
    neverPlayed,
    shamePct,
    shameScore,
    lifetimeHours,
    recentHours: hours(recentMinutes),
    playedThisYear,
    bounced,
    graves,
    comfort,
    gotAway,
    pileTop: unplayed.slice(0, 12),
    archetype,
    roasts,
    // The card already shows the never-launched share, so skip that line.
    cardRoast: (neverPlayed > 0 ? roasts[1] : undefined) ?? roasts[0],
  };
}
