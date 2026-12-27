import type { Library, SteamGame } from "@/lib/wrapped/types";

// A made-up library for the demo link and for building without a Steam key.
// Rows are [appid, name, lifetime hours, hours in the last two weeks, last
// played date or "" for never].
const rows: [number, string, number, number, string][] = [
  [1086940, "Baldur's Gate 3", 212, 0, "2026-03-02"],
  [1245620, "Elden Ring", 148, 0, "2026-07-19"],
  [1903340, "Clair Obscur: Expedition 33", 61, 0, "2026-06-11"],
  [1030300, "Hollow Knight: Silksong", 9.5, 0, "2026-09-21"],
  [2379780, "Balatro", 134, 11, "2026-12-24"],
  [730, "Counter-Strike 2", 1120, 6, "2026-12-22"],
  [2246340, "Monster Hunter Wilds", 23, 0, "2026-03-14"],
  [1771300, "Kingdom Come: Deliverance II", 4.2, 0, "2026-02-08"],
  [1569580, "Blue Prince", 7.8, 0, "2026-05-03"],
  [2001120, "Split Fiction", 1.3, 0, "2026-04-12"],
  [1091500, "Cyberpunk 2077", 38, 0, "2026-01-17"],
  [413150, "Stardew Valley", 96, 3.5, "2026-12-26"],
  [1145350, "Hades II", 27, 0, "2026-10-05"],
  [3527290, "PEAK", 0.9, 0, "2026-07-01"],
  [1627720, "Lies of P", 0.6, 0, "2026-08-30"],
  [292030, "The Witcher 3: Wild Hunt", 19, 0, "2023-11-04"],
  [1174180, "Red Dead Redemption 2", 14, 0, "2022-12-30"],
  [632470, "Disco Elysium", 3.1, 0, "2021-08-14"],
  [367520, "Hollow Knight", 31, 0, "2020-04-02"],
  [105600, "Terraria", 52, 0, "2019-06-20"],
  [753640, "Outer Wilds", 2.2, 0, "2024-02-11"],
  [814380, "Sekiro: Shadows Die Twice", 1.4, 0, "2022-03-09"],
  [435150, "Divinity: Original Sin 2", 6.5, 0, "2019-12-27"],
  [374320, "Dark Souls III", 88, 0, "2018-05-12"],
  [1716740, "Starfield", 11, 0, "2023-09-10"],
  [570, "Dota 2", 0.4, 0, "2017-01-03"],
  [620, "Portal 2", 9, 0, "2015-07-19"],
  [220, "Half-Life 2", 0, 0, ""],
  [504230, "Celeste", 0, 0, ""],
  [1687950, "Persona 5 Royal", 0, 0, ""],
  [1462040, "Final Fantasy VII Remake Intergrade", 0, 0, ""],
  [427520, "Factorio", 0, 0, ""],
  [294100, "RimWorld", 0, 0, ""],
  [1205520, "Pentiment", 0, 0, ""],
  [646570, "Slay the Spire", 0, 0, ""],
  [8870, "BioShock Infinite", 0, 0, ""],
  [203160, "Tomb Raider", 0, 0, ""],
  [412020, "Metro Exodus", 0, 0, ""],
  [870780, "Control", 0, 0, ""],
  [782330, "DOOM Eternal", 0, 0, ""],
  [264710, "Subnautica", 0, 0, ""],
  [275850, "No Man's Sky", 0, 0, ""],
  [1817230, "Hi-Fi RUSH", 0, 0, ""],
  [2215430, "Ghost of Tsushima", 0, 0, ""],
  [526870, "Satisfactory", 0, 0, ""],
  [1868140, "DAVE THE DIVER", 0, 0, ""],
  [1244090, "Sea of Stars", 0, 0, ""],
  [1145360, "Hades", 0, 0, ""],
  [1850570, "DEATH STRANDING DIRECTOR'S CUT", 0, 0, ""],
];

const games: SteamGame[] = rows.map(([appid, name, hours, hours2w, date]) => ({
  appid,
  name,
  minutes: Math.round(hours * 60),
  minutes2w: Math.round(hours2w * 60),
  lastPlayed: date ? Date.parse(`${date}T20:00:00Z`) / 1000 : 0,
}));

export const sampleLibrary: Library = {
  steamId: "sample",
  persona: "Sample Steve",
  avatar: null,
  games,
};

// Sample data was written for this moment; stats use it as "now".
export const sampleNow = Date.parse("2026-12-27T12:00:00Z");
