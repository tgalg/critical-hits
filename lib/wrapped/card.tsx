import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import type { Wrapped } from "@/lib/wrapped/stats";

export const cardSizes = {
  // Link previews on X, Discord, Reddit and messaging apps.
  wide: { width: 1200, height: 630 },
  // Stories and phone screenshots.
  story: { width: 1080, height: 1920 },
} as const;

export type CardFormat = keyof typeof cardSizes;

// Barlow (SIL Open Font License) matches the site's condensed wordmark.
const fonts = Promise.all([
  readFile(new URL("./fonts/Barlow-Medium.ttf", import.meta.url)),
  readFile(new URL("./fonts/Barlow-Bold.ttf", import.meta.url)),
  readFile(
    new URL("./fonts/BarlowCondensed-ExtraBoldItalic.ttf", import.meta.url),
  ),
]).then(([medium, bold, condensed]) => [
  {
    name: "Barlow",
    data: medium,
    weight: 500 as const,
    style: "normal" as const,
  },
  {
    name: "Barlow",
    data: bold,
    weight: 700 as const,
    style: "normal" as const,
  },
  {
    name: "Display",
    data: condensed,
    weight: 800 as const,
    style: "italic" as const,
  },
]);

const display = {
  fontFamily: "Display",
  fontStyle: "italic",
  fontWeight: 800,
} as const;

const ink = "#0a0a0a";
const panel = "#1c1c1c";
const mint = "#34d399";
const dim = "#a3a3a3";
const hot = "#fb7185";

function Spark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <path
        d="M32 2 L38.5 25.5 L62 32 L38.5 38.5 L32 62 L25.5 38.5 L2 32 L25.5 25.5 Z"
        transform="rotate(12 32 32)"
        fill={mint}
      />
    </svg>
  );
}

function Stat({
  value,
  label,
  scale,
  stacked,
  color = "white",
}: {
  value: string;
  label: string;
  scale: number;
  stacked: boolean;
  color?: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: stacked ? "row" : "column",
        alignItems: stacked ? "center" : "flex-start",
        gap: stacked ? 28 : 4,
        // Side by side, the three tiles share the width equally.
        ...(stacked ? {} : { flexGrow: 1, flexBasis: 0 }),
        background: panel,
        borderRadius: 20 * scale,
        padding: `${16 * scale}px ${22 * scale}px`,
      }}
    >
      <div style={{ ...display, fontSize: 64 * scale, lineHeight: 1, color }}>
        {value}
      </div>
      <div style={{ fontSize: 22 * scale, color: dim }}>{label}</div>
    </div>
  );
}

// The share card. Satori supports flexbox only, so every box sets display.
export async function renderCard(
  wrapped: Wrapped,
  format: CardFormat,
  site: string,
) {
  const { width, height } = cardSizes[format];
  const story = format === "story";
  const scale = story ? 1.5 : 1;
  const roast = wrapped.cardRoast;
  const dropped = wrapped.graves.length + wrapped.bounced.length;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: ink,
        color: "white",
        padding: story ? "120px 80px" : "44px 60px",
        fontFamily: "Barlow",
        fontWeight: 500,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 * scale }}>
        <Spark size={30 * scale} />
        <div
          style={{
            display: "flex",
            fontSize: 24 * scale,
            color: dim,
            letterSpacing: 2,
            textTransform: "uppercase",
            fontWeight: 700,
          }}
        >
          {`${wrapped.persona}'s ${wrapped.year} on Steam, roasted`}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: story ? "column" : "row",
          alignItems: story ? "flex-start" : "center",
          gap: (story ? 60 : 40) * scale,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            ...(story ? {} : { flexGrow: 1, flexBasis: 0 }),
          }}
        >
          <div
            style={{
              ...display,
              fontSize: (story ? 104 : 96) * scale,
              lineHeight: 0.95,
              color: mint,
              textTransform: "uppercase",
            }}
          >
            {wrapped.archetype.title}
          </div>
          <div
            style={{
              fontSize: 30 * scale,
              marginTop: 14 * scale,
              lineHeight: 1.25,
            }}
          >
            {wrapped.archetype.tagline}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            width: 210 * scale,
            height: 210 * scale,
            borderRadius: 999,
            border: `${8 * scale}px solid ${hot}`,
          }}
        >
          <div style={{ ...display, fontSize: 104 * scale, lineHeight: 1 }}>
            {String(wrapped.shameScore)}
          </div>
          <div style={{ fontSize: 20 * scale, color: dim }}>shame score</div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          fontSize: 26 * scale,
          lineHeight: 1.3,
          color: "#e5e5e5",
          borderLeft: `${6 * scale}px solid ${hot}`,
          paddingLeft: 20 * scale,
        }}
      >
        {roast}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: story ? "column" : "row",
          gap: 16 * scale,
        }}
      >
        <Stat
          scale={scale}
          stacked={story}
          value={`${wrapped.shamePct}%`}
          label={`never launched (${wrapped.neverPlayed} of ${wrapped.owned})`}
          color={hot}
        />
        <Stat
          scale={scale}
          stacked={story}
          value={String(wrapped.playedThisYear.length)}
          label={`games played in ${wrapped.year}`}
        />
        <Stat
          scale={scale}
          stacked={story}
          value={String(dropped)}
          label={`dropped in ${wrapped.year}`}
        />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 22 * scale,
          color: dim,
        }}
      >
        <div>Get roasted at</div>
        <div style={{ color: mint, fontWeight: 700 }}>{site}</div>
      </div>
    </div>,
    {
      width,
      height,
      fonts: await fonts,
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" },
    },
  );
}
