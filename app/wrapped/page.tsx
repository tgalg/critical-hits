import type { Metadata } from "next";
import Link from "next/link";
import { SparkMark } from "@/components/brand";
import { ProfileForm } from "@/components/wrapped/profile-form";
import { wrapYear } from "@/lib/wrapped/stats";

const year = wrapYear(Date.now());

export const metadata: Metadata = {
  title: `Pile of Shame ${year}: your Steam library, roasted`,
  description:
    "Paste your Steam profile and find out what your library says about you. The games you never launched, the ones you quietly dropped, and a card to share. No sign-in.",
};

export default async function WrappedHome({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main
      data-standalone
      className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-10 px-5 py-12 sm:py-20"
    >
      <div className="flex items-center gap-2 text-sm tracking-widest uppercase">
        <SparkMark className="size-5" />
        <span className="text-muted-foreground">Pile of Shame {year}</span>
      </div>

      <section className="flex flex-col gap-4">
        <h1 className="text-4xl leading-tight font-extrabold sm:text-6xl">
          Your {year} on Steam, <span className="text-primary">roasted.</span>
        </h1>
        <p className="text-muted-foreground text-lg">
          Paste your Steam profile. We dig up the games you bought and never
          launched, the ones you quietly dropped this year, and tell you exactly
          what that says about you. Then you get a card to share.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <ProfileForm />
        {error === "invalid" && (
          <p role="alert" className="text-sm text-rose-400">
            That doesn&apos;t look like a Steam profile. Paste the link from
            your profile page, like steamcommunity.com/id/yourname.
          </p>
        )}
        <p className="text-muted-foreground text-sm">
          No sign-in. We never ask for your Steam login, only the public link to
          your profile. Your game list has to be public.{" "}
          <Link href="/wrapped/sample" className="text-primary underline">
            See an example roast
          </Link>
          .
        </p>
      </section>

      <section className="bg-card flex flex-col gap-2 rounded-2xl p-5 text-sm">
        <h2 className="font-semibold">Where do I find my profile link?</h2>
        <p className="text-muted-foreground">
          In Steam, click your name at the top and choose Profile. Copy the
          address of that page. On your phone, open your profile in the Steam
          app, tap the three dots, then Copy page URL. A custom URL name or a
          17-digit Steam ID works too.
        </p>
      </section>

      <footer className="text-muted-foreground mt-auto text-xs">
        Not affiliated with Valve or Steam. Game data comes from the public
        Steam Web API. We don&apos;t keep your library.
      </footer>
    </main>
  );
}
