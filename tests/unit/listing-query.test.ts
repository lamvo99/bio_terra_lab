import { describe, expect, it } from "vitest";
import { cleanListingValues, matchesSearch, withoutPage } from "@/lib/listing-query";

describe("listing query helpers", () => {
  it("matches text case-insensitively across scalar and array fields", () => {
    expect(matchesSearch("FICUS", "Creeping fig", ["Ficus pumila"])).toBe(true);
    expect(matchesSearch("moss", "Pumice", "Drainage rock")).toBe(false);
    expect(matchesSearch("", "anything")).toBe(true);
    expect(matchesSearch(undefined, null, "anything")).toBe(true);
  });

  it("trims values and drops empty filter entries", () => {
    expect(cleanListingValues({ q: "  moss ", type: "", page: undefined, light: "low" })).toEqual({
      q: "moss",
      light: "low",
    });
  });

  it("removes only the page key when preparing filter values", () => {
    expect(withoutPage({ page: "2", light: "low" })).toEqual({ light: "low" });
    expect(withoutPage({ light: "low" })).toEqual({ light: "low" });
  });
});
