import { renderCard, type CardFormat } from "@/lib/wrapped/card";
import { loadWrapped, siteHost } from "@/lib/wrapped/load";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ profile: string }> },
) {
  const { profile } = await params;
  const format: CardFormat =
    new URL(request.url).searchParams.get("format") === "story"
      ? "story"
      : "wide";
  const result = await loadWrapped(profile);
  if (!result.ok) return new Response("Not found", { status: 404 });
  return renderCard(result.wrapped, format, `${siteHost()}/wrapped`);
}
