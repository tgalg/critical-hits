"use client";

import { useState } from "react";
import { recordShare } from "@/app/wrapped/actions";

export function ShareButtons({
  slug,
  pageUrl,
  storyCardUrl,
  text,
}: {
  slug: string;
  pageUrl: string;
  storyCardUrl: string;
  text: string;
}) {
  const [note, setNote] = useState<string | null>(null);

  function counted() {
    recordShare(slug).catch(() => {});
  }

  async function share() {
    counted();
    try {
      // On phones, share the card image itself so it lands in stories.
      const response = await fetch(storyCardUrl);
      const blob = await response.blob();
      const file = new File([blob], "pile-of-shame.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${text} ${pageUrl}` });
        return;
      }
      if (navigator.share) {
        await navigator.share({ text, url: pageUrl });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    await copy();
  }

  async function copy() {
    counted();
    try {
      await navigator.clipboard.writeText(pageUrl);
      setNote("Link copied.");
    } catch {
      setNote(pageUrl);
    }
  }

  const xUrl = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(pageUrl)}`;
  const redditUrl = `https://www.reddit.com/submit?url=${encodeURIComponent(pageUrl)}&title=${encodeURIComponent(text)}`;
  const button =
    "rounded-xl border px-4 py-2.5 text-sm font-semibold hover:bg-card";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={share}
          className="bg-primary text-primary-foreground rounded-xl px-5 py-2.5 text-sm font-semibold hover:opacity-90"
        >
          Share my roast
        </button>
        <a
          href={storyCardUrl}
          download="pile-of-shame.png"
          onClick={counted}
          className={button}
        >
          Download card
        </a>
        <button type="button" onClick={copy} className={button}>
          Copy link
        </button>
        <a
          href={xUrl}
          target="_blank"
          rel="noreferrer"
          onClick={counted}
          className={button}
        >
          Post on X
        </a>
        <a
          href={redditUrl}
          target="_blank"
          rel="noreferrer"
          onClick={counted}
          className={button}
        >
          Reddit
        </a>
      </div>
      {note && (
        <p role="status" className="text-muted-foreground text-sm break-all">
          {note}
        </p>
      )}
    </div>
  );
}
