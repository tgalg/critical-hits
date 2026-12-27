"use client";

import { useState } from "react";
import { recordRecapInterest } from "@/app/wrapped/actions";

// A fake door: it measures whether people want a spoiler-free "where was I?"
// recap before anyone builds one.
export function RecapInterest({
  slug,
  appid,
}: {
  slug: string;
  appid: number;
}) {
  const [asked, setAsked] = useState(false);
  if (asked)
    return (
      <p className="text-muted-foreground text-xs">
        Noted. Spoiler-free recaps are coming soon.
      </p>
    );
  return (
    <button
      type="button"
      onClick={() => {
        setAsked(true);
        recordRecapInterest(slug, appid).catch(() => {});
      }}
      className="text-primary self-start text-xs font-semibold underline"
    >
      Where was I? Get a spoiler-free recap
    </button>
  );
}
