import { notFound } from "next/navigation";
import { getCurrentAdmin } from "@/lib/session";
import { getWrappedCounts, wrappedEventKinds } from "@/lib/wrapped/events";

export const metadata = { title: "Pile of Shame stats" };

// Test results for the Steam roast page, for moderators only.
export default async function WrappedStats() {
  if (!(await getCurrentAdmin())) notFound();
  const rows = await getWrappedCounts(14);
  const days = [...new Set(rows.map((row) => row.day))];
  const total = (kind: string, field: "events" | "people") =>
    rows
      .filter((row) => row.kind === kind)
      .reduce((sum, row) => sum + row[field], 0);
  const lookups = total("lookup", "people");
  const sharers = total("share", "people");

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-5 py-10">
      <h1 className="text-2xl font-bold">Pile of Shame, last 14 days</h1>
      <p className="text-muted-foreground text-sm">
        Profiles roasted: {lookups}. Profiles shared: {sharers} (
        {lookups ? Math.round((sharers / lookups) * 100) : 0}%). The test passes
        at 1,000 profiles in a week with 10% sharing. Distinct counts are per
        day, so the totals can count one person twice.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-muted-foreground text-left">
              <th className="py-2 pr-4">Day (UTC)</th>
              {wrappedEventKinds.map((kind) => (
                <th key={kind} className="py-2 pr-4">
                  {kind}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr key={day} className="border-t">
                <td className="py-2 pr-4">{day}</td>
                {wrappedEventKinds.map((kind) => {
                  const row = rows.find(
                    (r) => r.day === day && r.kind === kind,
                  );
                  return (
                    <td key={kind} className="py-2 pr-4">
                      {row ? `${row.events} (${row.people})` : "0"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-muted-foreground text-xs">
        Each cell is events (distinct profiles).
      </p>
    </main>
  );
}
