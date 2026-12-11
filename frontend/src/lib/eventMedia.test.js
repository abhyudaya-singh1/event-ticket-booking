import { describe, expect, it } from "vitest";
import { eventImage } from "./eventMedia";

describe("event images", () => {
  it("uses the picture that matches the category", () => {
    expect(eventImage({ category: "concert" })).toBe("/images/concert.jpg");
    expect(eventImage({ category: "Sports" })).toBe("/images/sports.jpg");
  });

  it("gives an unknown category a stable fallback", () => {
    const first = eventImage({ category: "comedy", code: "EVT-9001" });
    const second = eventImage({ category: "comedy", code: "EVT-9001" });
    expect(first).toBe(second);
    expect(first.startsWith("/images/")).toBe(true);
  });

  it("always returns a usable path, even for an empty event", () => {
    expect(eventImage({}).startsWith("/images/")).toBe(true);
    expect(eventImage(undefined).startsWith("/images/")).toBe(true);
  });
});
