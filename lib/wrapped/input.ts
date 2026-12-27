// Turns what a visitor pastes into a Steam profile reference. Accepts a
// profile URL (steamcommunity.com/id/<name> or /profiles/<id64>), a bare
// 64-bit Steam id, or a bare custom URL name.

export type ProfileRef =
  { kind: "id64"; value: string } | { kind: "vanity"; value: string };

const ID64 = /^7656119\d{10}$/;
// Steam custom URLs are 2 to 32 letters, digits, underscores or dashes.
const VANITY = /^[A-Za-z0-9_-]{2,32}$/;

export function parseProfileInput(raw: string): ProfileRef | null {
  let text = raw.trim();
  if (!text) return null;

  const url = text.match(
    /^(?:https?:\/\/)?(?:www\.)?steamcommunity\.com\/(id|profiles)\/([^/?#\s]+)/i,
  );
  if (url) {
    const [, type, value] = url;
    if (type.toLowerCase() === "profiles") {
      return ID64.test(value) ? { kind: "id64", value } : null;
    }
    try {
      text = decodeURIComponent(value);
    } catch {
      // Malformed percent encoding, such as /id/%oops.
      return null;
    }
  } else if (/[/.:]/.test(text)) {
    // Some other URL or domain: not a Steam profile.
    return null;
  }

  if (ID64.test(text)) return { kind: "id64", value: text };
  if (VANITY.test(text)) return { kind: "vanity", value: text };
  return null;
}

// The path segment a results page uses for a profile reference.
export function profileSlug(ref: ProfileRef) {
  return ref.kind === "vanity" ? ref.value.toLowerCase() : ref.value;
}
