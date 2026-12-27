import { describe, expect, it } from "vitest";
import { sampleLibrary, sampleNow } from "@/lib/wrapped/sample";
import { computeWrapped, formatHours, wrapYear } from "@/lib/wrapped/stats";
import type { Library, SteamGame } from "@/lib/wrapped/types";

const now = Date.parse("2026-12-27T12:00:00Z");
const at = (date: string) => Date.parse(`${date}T12:00:00Z`) / 1000;
function game(appid: number, hours: number, date = "", hours2w = 0): SteamGame {
  return {
    appid,
    name: `Game ${appid}`,
    minutes: Math.round(hours * 60),
    minutes2w: Math.round(hours2w * 60),
    lastPlayed: date ? at(date) : 0,
  };
}
const library = (games: SteamGame[]): Library => ({
  steamId: "1",
  persona: "Test",
  avatar: null,
  games,
});

describe("wrapYear", () => {
  it("wraps the current year, or last year in January", () => {
    expect(wrapYear(now)).toBe(2026);
    expect(wrapYear(Date.parse("2027-01-10T00:00:00Z"))).toBe(2026);
    expect(wrapYear(Date.parse("2027-02-01T00:00:00Z"))).toBe(2027);
  });
});

describe("computeWrapped", () => {
  it("only counts games last played this year as played this year", () => {
    const wrapped = computeWrapped(
      library([
        game(1, 50, "2026-05-01"),
        game(2, 50, "2025-12-31"),
        game(3, 0),
      ]),
      now,
    );
    expect(wrapped.playedThisYear.map((g) => g.appid)).toEqual([1]);
    expect(wrapped.neverPlayed).toBe(1);
    expect(wrapped.shamePct).toBe(33);
    expect(wrapped.gotAway?.appid).toBe(2);
  });

  it("counts December games replayed in January toward last year", () => {
    const january = Date.parse("2027-01-05T12:00:00Z");
    const wrapped = computeWrapped(
      library([game(1, 20, "2027-01-02"), game(2, 20, "2025-06-01")]),
      january,
    );
    expect(wrapped.year).toBe(2026);
    expect(wrapped.playedThisYear.map((g) => g.appid)).toEqual([1]);
    expect(wrapped.archetype.title).not.toBe("The Ghost");
  });

  it("finds games dropped this year", () => {
    const wrapped = computeWrapped(
      library([
        game(1, 5, "2026-03-01"), // grave: a few hours, idle since March
        game(2, 5, "2026-12-20"), // still playing
        game(3, 80, "2026-03-01"), // too many hours to call dropped
        game(4, 0.5, "2026-06-01"), // bounced
      ]),
      now,
    );
    expect(wrapped.graves.map((g) => g.appid)).toEqual([1]);
    expect(wrapped.bounced.map((g) => g.appid)).toEqual([4]);
    expect(wrapped.comfort?.appid).toBe(3);
  });

  it("calls a mostly unplayed library a collector", () => {
    const wrapped = computeWrapped(
      library([game(1, 10, "2026-12-01"), game(2, 0), game(3, 0)]),
      now,
    );
    expect(wrapped.archetype.title).toBe("The Collector");
    expect(wrapped.roasts[0]).toContain("2 of your 3 games");
  });

  it("calls a library with nothing played this year a ghost", () => {
    const wrapped = computeWrapped(library([game(1, 10, "2024-01-01")]), now);
    expect(wrapped.archetype.title).toBe("The Ghost");
    expect(wrapped.shameScore).toBeLessThanOrEqual(99);
  });

  it("builds a full roast from the sample library", () => {
    const wrapped = computeWrapped(sampleLibrary, sampleNow);
    expect(wrapped.year).toBe(2026);
    expect(wrapped.graves.length).toBeGreaterThan(0);
    expect(wrapped.bounced.length).toBeGreaterThan(0);
    expect(wrapped.roasts.length).toBeGreaterThanOrEqual(4);
  });
});

describe("formatHours", () => {
  it("uses minutes under an hour and rounds bigger numbers", () => {
    expect(formatHours(36)).toBe("36 minutes");
    expect(formatHours(60)).toBe("1 hour");
    expect(formatHours(90)).toBe("1.5 hours");
    expect(formatHours(1120 * 60)).toBe("1,120 hours");
  });
});
