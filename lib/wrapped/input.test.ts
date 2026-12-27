import { describe, expect, it } from "vitest";
import { parseProfileInput } from "@/lib/wrapped/input";

describe("parseProfileInput", () => {
  it("reads custom URL profile links", () => {
    expect(parseProfileInput("https://steamcommunity.com/id/Gabe_N/")).toEqual({
      kind: "vanity",
      value: "Gabe_N",
    });
    expect(parseProfileInput("steamcommunity.com/id/gaben?l=en")).toEqual({
      kind: "vanity",
      value: "gaben",
    });
  });

  it("reads numeric profile links and bare ids", () => {
    const id = "76561197960287930";
    expect(
      parseProfileInput(`https://www.steamcommunity.com/profiles/${id}/games`),
    ).toEqual({ kind: "id64", value: id });
    expect(parseProfileInput(` ${id} `)).toEqual({ kind: "id64", value: id });
  });

  it("treats a bare name as a custom URL", () => {
    expect(parseProfileInput("gaben")).toEqual({
      kind: "vanity",
      value: "gaben",
    });
  });

  it("rejects other sites and junk", () => {
    expect(parseProfileInput("")).toBeNull();
    expect(parseProfileInput("https://steam-community.ru/id/gaben")).toBeNull();
    expect(parseProfileInput("steamcommunity.com/profiles/123")).toBeNull();
    expect(parseProfileInput("has spaces")).toBeNull();
    expect(parseProfileInput("steamcommunity.com/id/%oops")).toBeNull();
  });
});
