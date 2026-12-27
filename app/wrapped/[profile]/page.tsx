import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";
import { SparkMark } from "@/components/brand";
import { ProfileForm } from "@/components/wrapped/profile-form";
import { RecapInterest } from "@/components/wrapped/recap-interest";
import { ShareButtons } from "@/components/wrapped/share-buttons";
import { recordWrappedEvent } from "@/lib/wrapped/events";
import { loadWrapped, siteHost } from "@/lib/wrapped/load";
import { formatHours, monthName } from "@/lib/wrapped/stats";
import type { SteamGame } from "@/lib/wrapped/types";

type Props = { params: Promise<{ profile: string }> };

function siteUrl() {
  return `https://${siteHost()}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { profile } = await params;
  const result = await loadWrapped(profile);
  if (!result.ok) return { title: "Pile of Shame", robots: { index: false } };
  const { wrapped } = result;
  const title = `${wrapped.persona} is ${wrapped.archetype.title}`;
  const description = `${wrapped.archetype.tagline} Shame score ${wrapped.shameScore}. Get your own Steam roast.`;
  const image = {
    url: `/wrapped/${profile}/card?format=wide`,
    width: 1200,
    height: 630,
    alt: `${wrapped.persona}'s Steam roast card`,
  };
  return {
    metadataBase: new URL(siteUrl()),
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, images: [image] },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

function cover(appid: number) {
  return `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/header.jpg`;
}

function GameRow({ game, detail }: { game: SteamGame; detail: string }) {
  return (
    <div className="flex items-center gap-3">
      {/* Steam's CDN serves these at their final size, so next/image adds nothing. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={cover(game.appid)}
        alt=""
        loading="lazy"
        className="bg-muted aspect-[460/215] w-28 shrink-0 rounded-md object-cover"
      />
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-semibold">{game.name}</span>
        <span className="text-muted-foreground text-sm">{detail}</span>
      </div>
    </div>
  );
}

function Section({
  title,
  blurb,
  children,
}: {
  title: string;
  blurb: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="text-muted-foreground text-sm">{blurb}</p>
      </div>
      {children}
    </section>
  );
}

const failureCopy = {
  invalid: {
    title: "That doesn't look like a Steam profile",
    body: "Paste the link from your Steam profile page, like steamcommunity.com/id/yourname.",
  },
  not_found: {
    title: "We couldn't find that profile",
    body: "Check the link and try again. If you use a custom URL, paste the whole profile link instead of just the name.",
  },
  private: {
    title: "Your game list is private",
    body: "Steam hides game lists by default, so we can't see what to roast. It takes a minute to fix.",
  },
  hidden_playtime: {
    title: "Your playtime is hidden",
    body: "Your games are public, but Steam is set to keep your total playtime private, so every game shows zero hours.",
  },
  empty: {
    title: "No games here",
    body: "This profile doesn't own any games we can see. Nothing to roast, which is its own kind of sad.",
  },
  unavailable: {
    title: "Steam isn't answering right now",
    body: "Steam's servers didn't respond. Give it a minute and try again.",
  },
} as const;

export default async function WrappedResult({ params }: Props) {
  const { profile } = await params;
  const result = await loadWrapped(profile);

  if (!result.ok) {
    const copy = failureCopy[result.reason];
    const privacy =
      result.reason === "private" || result.reason === "hidden_playtime";
    return (
      <main
        data-standalone
        className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 px-5 py-12"
      >
        <Link href="/wrapped" className="flex items-center gap-2 text-sm">
          <SparkMark className="size-5" />
          <span className="text-muted-foreground tracking-widest uppercase">
            Pile of Shame
          </span>
        </Link>
        <h1 className="text-3xl font-extrabold">{copy.title}</h1>
        <p className="text-muted-foreground">{copy.body}</p>
        {privacy && (
          <ol className="bg-card flex list-decimal flex-col gap-2 rounded-2xl p-5 pl-10">
            <li>
              Open your{" "}
              <a
                href="https://steamcommunity.com/my/edit/settings"
                target="_blank"
                rel="noreferrer"
                className="text-primary underline"
              >
                Steam privacy settings
              </a>
              .
            </li>
            <li>Set &quot;Game details&quot; to Public.</li>
            <li>
              Untick &quot;Always keep my total playtime private&quot; under it.
            </li>
            <li>Come back and press Roast me again.</li>
          </ol>
        )}
        <ProfileForm
          defaultValue={
            result.reason === "invalid"
              ? undefined
              : decodeURIComponent(profile)
          }
        />
      </main>
    );
  }

  const { wrapped } = result;
  after(() => recordWrappedEvent("view", result.steamId));

  const pageUrl = `${siteUrl()}/wrapped/${profile}`;
  const shareText = `Steam says I'm ${wrapped.archetype.title}. Shame score ${wrapped.shameScore}. ${wrapped.shamePct}% of my library has never been launched.`;
  const dropped = wrapped.graves.length + wrapped.bounced.length;

  return (
    <main
      data-standalone
      className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-12 px-5 py-10 sm:py-16"
    >
      <header className="flex items-center gap-3">
        {result.avatar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={result.avatar} alt="" className="size-10 rounded-lg" />
        )}
        <div className="flex flex-col">
          <span className="font-semibold">{wrapped.persona}</span>
          <span className="text-muted-foreground text-sm">
            {wrapped.year} on Steam, roasted
          </span>
        </div>
        <Link
          href="/wrapped"
          className="text-muted-foreground ml-auto flex items-center gap-1.5 text-xs tracking-widest uppercase"
        >
          <SparkMark className="size-4" /> Pile of Shame
        </Link>
      </header>

      <section className="flex flex-col gap-6">
        <div className="flex items-center gap-6">
          <div className="flex flex-1 flex-col gap-2">
            <p className="text-muted-foreground text-sm">Your verdict</p>
            <h1 className="text-primary text-4xl leading-none font-extrabold sm:text-6xl">
              {wrapped.archetype.title}
            </h1>
            <p className="text-lg">{wrapped.archetype.tagline}</p>
          </div>
          <div
            className="flex size-28 shrink-0 flex-col items-center justify-center rounded-full border-8 border-rose-400 sm:size-36"
            title="Half the share of games you never launched, plus 3 for every game you dropped this year."
          >
            <span className="text-4xl font-extrabold sm:text-5xl">
              {wrapped.shameScore}
            </span>
            <span className="text-muted-foreground text-xs">shame score</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-card rounded-xl p-3">
            <div className="text-2xl font-extrabold text-rose-400">
              {wrapped.shamePct}%
            </div>
            <div className="text-muted-foreground text-xs">never launched</div>
          </div>
          <div className="bg-card rounded-xl p-3">
            <div className="text-2xl font-extrabold">
              {wrapped.playedThisYear.length}
            </div>
            <div className="text-muted-foreground text-xs">
              played in {wrapped.year}
            </div>
          </div>
          <div className="bg-card rounded-xl p-3">
            <div className="text-2xl font-extrabold">{dropped}</div>
            <div className="text-muted-foreground text-xs">
              dropped in {wrapped.year}
            </div>
          </div>
        </div>

        <ul className="flex flex-col gap-3">
          {wrapped.roasts.map((line) => (
            <li key={line} className="border-l-4 border-rose-400 pl-4">
              {line}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/wrapped/${profile}/card?format=wide`}
          alt="Your shareable roast card"
          width={1200}
          height={630}
          className="w-full rounded-2xl border"
        />
        <ShareButtons
          slug={profile}
          pageUrl={pageUrl}
          storyCardUrl={`/wrapped/${profile}/card?format=story`}
          text={shareText}
        />
      </section>

      {wrapped.graves.length > 0 && (
        <Section
          title={`Left for dead in ${wrapped.year}`}
          blurb="Games you got a few hours into this year, then never touched again."
        >
          {wrapped.graves.map((game) => (
            <div key={game.appid} className="flex flex-col gap-1.5">
              <GameRow
                game={game}
                detail={`${formatHours(game.minutes)} in, last seen in ${monthName(game.lastPlayed)}`}
              />
              <RecapInterest slug={profile} appid={game.appid} />
            </div>
          ))}
        </Section>
      )}

      {wrapped.bounced.length > 0 && (
        <Section
          title="Bounced off"
          blurb="Played this year for less than two hours. Love at first sight, it was not."
        >
          {wrapped.bounced.map((game) => (
            <GameRow
              key={game.appid}
              game={game}
              detail={`${formatHours(game.minutes)} total`}
            />
          ))}
        </Section>
      )}

      {wrapped.comfort && (
        <Section
          title="Your comfort blanket"
          blurb={`The game you played in ${wrapped.year} with the most hours on it, ever.`}
        >
          <GameRow
            game={wrapped.comfort}
            detail={`${formatHours(wrapped.comfort.minutes)} lifetime`}
          />
        </Section>
      )}

      {wrapped.gotAway && (
        <Section
          title="The one that got away"
          blurb="Your biggest game that you didn't touch at all this year."
        >
          <div className="flex flex-col gap-1.5">
            <GameRow
              game={wrapped.gotAway}
              detail={`${formatHours(wrapped.gotAway.minutes)} in, last played ${monthName(wrapped.gotAway.lastPlayed)} ${new Date(wrapped.gotAway.lastPlayed * 1000).getUTCFullYear()}`}
            />
            <RecapInterest slug={profile} appid={wrapped.gotAway.appid} />
          </div>
        </Section>
      )}

      {wrapped.pileTop.length > 0 && (
        <Section
          title="The pile"
          blurb={`${wrapped.neverPlayed} games you own and have never launched. Here are a few of them, waiting.`}
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {wrapped.pileTop.map((game) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={game.appid}
                src={cover(game.appid)}
                alt={game.name}
                title={game.name}
                loading="lazy"
                className="bg-muted aspect-[460/215] w-full rounded-md object-cover opacity-70 grayscale"
              />
            ))}
          </div>
        </Section>
      )}

      <section className="bg-card flex flex-col gap-3 rounded-2xl p-5">
        <h2 className="font-semibold">Roast a friend</h2>
        <ProfileForm />
      </section>

      <footer className="text-muted-foreground flex flex-col gap-2 text-xs">
        <p>
          Steam only shares each game&apos;s lifetime hours and the last time
          you played it, so &quot;played in {wrapped.year}&quot; means games you
          last played this year. Games played before 2009, or only through
          family sharing, can show as never launched. In January, games you
          played since New Year count too.
        </p>
        <p>Not affiliated with Valve or Steam.</p>
      </footer>
    </main>
  );
}
