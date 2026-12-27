import "server-only";
import { cache } from "react";
import { parseProfileInput } from "@/lib/wrapped/input";
import { sampleNow } from "@/lib/wrapped/sample";
import { computeWrapped, type Wrapped } from "@/lib/wrapped/stats";
import { loadLibrary } from "@/lib/wrapped/steam";
import type { LookupFailure } from "@/lib/wrapped/types";

export type WrappedResult =
  | { ok: true; wrapped: Wrapped; steamId: string; avatar: string | null }
  | { ok: false; reason: LookupFailure | "invalid" };

// The page, its metadata and its share images all call this for one slug,
// so it is cached per request.
export const loadWrapped = cache(
  async (slug: string): Promise<WrappedResult> => {
    // Route params arrive already decoded, so decoding again would turn a
    // literal "%" into an error.
    const ref = slug === "sample" ? "sample" : parseProfileInput(slug);
    if (!ref) return { ok: false, reason: "invalid" };
    const result = await loadLibrary(ref);
    if (!result.ok) return result;
    const now = ref === "sample" ? sampleNow : Date.now();
    return {
      ok: true,
      wrapped: computeWrapped(result.library, now),
      steamId: result.library.steamId,
      avatar: result.library.avatar,
    };
  },
);

// The address shown on share cards: the production host, else this one.
export function siteHost() {
  const url = process.env.BETTER_AUTH_URL;
  try {
    return url ? new URL(url).host : "criticalhits.gg";
  } catch {
    return "criticalhits.gg";
  }
}
