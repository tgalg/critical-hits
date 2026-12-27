"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { recordWrappedEvent } from "@/lib/wrapped/events";
import { parseProfileInput, profileSlug } from "@/lib/wrapped/input";
import { loadWrapped } from "@/lib/wrapped/load";
import { loadLibrary, steamCacheTag } from "@/lib/wrapped/steam";

export async function lookupProfile(formData: FormData) {
  const raw = String(formData.get("profile") ?? "");
  const ref = parseProfileInput(raw);
  if (!ref) redirect(`/wrapped?error=invalid`);

  // A visitor submitting again usually just changed their privacy settings,
  // so skip whatever Steam told us before.
  updateTag(steamCacheTag(ref));
  const result = await loadLibrary(ref);
  await recordWrappedEvent(
    result.ok ? "lookup" : "lookup_failed",
    result.ok ? result.library.steamId : null,
  );
  redirect(`/wrapped/${encodeURIComponent(profileSlug(ref))}`);
}

export async function recordShare(slug: string) {
  const result = await loadWrapped(slug);
  if (result.ok) await recordWrappedEvent("share", result.steamId);
}

export async function recordRecapInterest(slug: string, appid: number) {
  if (!Number.isInteger(appid)) return;
  const result = await loadWrapped(slug);
  if (result.ok) await recordWrappedEvent("recap_interest", result.steamId);
}
