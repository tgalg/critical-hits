import "server-only";
import { createHash } from "node:crypto";
import { sql } from "drizzle-orm";
import { getDatabase } from "@/lib/db";
import { wrappedEvents } from "@/lib/db/schema";

export const wrappedEventKinds = [
  // A visitor submitted a profile and it worked.
  "lookup",
  // A visitor submitted a profile that was private, hidden or not found.
  "lookup_failed",
  // Someone opened a results page (owners and people following a share).
  "view",
  // The share, copy, post or download buttons.
  "share",
  // The "where was I?" recap button on an abandoned game (a fake door).
  "recap_interest",
] as const;
export type WrappedEventKind = (typeof wrappedEventKinds)[number];

function subjectHash(steamId: string) {
  const salt = process.env.BETTER_AUTH_SECRET ?? "";
  return createHash("sha256")
    .update(`${salt}:${steamId}`)
    .digest("hex")
    .slice(0, 24);
}

// Counting must never break the page, so failures are only logged.
export async function recordWrappedEvent(
  kind: WrappedEventKind,
  steamId?: string | null,
) {
  if (!process.env.DATABASE_URL) return;
  try {
    await getDatabase()
      .insert(wrappedEvents)
      .values({ kind, subject: steamId ? subjectHash(steamId) : null });
  } catch (error) {
    console.error("Could not record wrapped event", error);
  }
}

export type WrappedDay = {
  day: string;
  kind: string;
  events: number;
  people: number;
};

// Events and distinct profiles per day and kind, newest day first.
export async function getWrappedCounts(days = 14) {
  const result = await getDatabase().execute<WrappedDay>(sql`
    select to_char(date_trunc('day', created_at at time zone 'UTC'), 'YYYY-MM-DD') as day,
           kind,
           count(*)::int as events,
           count(distinct subject)::int as people
    from wrapped_events
    where created_at > now() - make_interval(days => ${days})
    group by 1, 2
    order by 1 desc, 2`);
  return result.rows;
}
