import { lookupProfile } from "@/app/wrapped/actions";

export function ProfileForm({ defaultValue }: { defaultValue?: string }) {
  return (
    <form action={lookupProfile} className="flex flex-col gap-3 sm:flex-row">
      <label htmlFor="profile" className="sr-only">
        Steam profile link or custom URL name
      </label>
      <input
        id="profile"
        name="profile"
        required
        defaultValue={defaultValue}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        placeholder="steamcommunity.com/id/yourname"
        className="bg-card focus:ring-primary min-w-0 flex-1 rounded-xl border px-4 py-3 text-base outline-none focus:ring-2"
      />
      <button
        type="submit"
        className="bg-primary text-primary-foreground rounded-xl px-6 py-3 font-semibold hover:opacity-90"
      >
        Roast me
      </button>
    </form>
  );
}
