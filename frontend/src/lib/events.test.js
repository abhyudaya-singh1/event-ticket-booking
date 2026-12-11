import { describe, expect, it } from "vitest";
import { canBook, canCancel, hasStarted, isSoldOut, maxTicketsFor, seatsLabel } from "./events";

const now = new Date("2027-01-10T12:00:00Z");
const future = { starts_at: "2027-01-11T12:00:00Z", seats_available: 5 };
const past = { starts_at: "2027-01-09T12:00:00Z", seats_available: 5 };

describe("event rules", () => {
  it("knows when an event has started", () => {
    expect(hasStarted(past, now)).toBe(true);
    expect(hasStarted(future, now)).toBe(false);
  });

  it("knows when an event is sold out", () => {
    expect(isSoldOut({ seats_available: 0 })).toBe(true);
    expect(isSoldOut({ seats_available: 2 })).toBe(false);
  });

  it("only allows booking future events with seats", () => {
    expect(canBook(future, now)).toBe(true);
    expect(canBook(past, now)).toBe(false);
    expect(canBook({ ...future, seats_available: 0 }, now)).toBe(false);
  });

  it("only allows cancelling confirmed bookings for events that have not started", () => {
    const booking = { status: "confirmed", event: future };
    expect(canCancel(booking, now)).toBe(true);
    expect(canCancel({ ...booking, status: "cancelled" }, now)).toBe(false);
    expect(canCancel({ ...booking, event: past }, now)).toBe(false);
  });

  it("describes the seats left", () => {
    expect(seatsLabel({ seats_available: 0 })).toBe("Sold out");
    expect(seatsLabel({ seats_available: 1 })).toBe("1 seat left");
    expect(seatsLabel({ seats_available: 42 })).toBe("42 seats left");
  });

  it("caps the ticket picker at the seats available", () => {
    expect(maxTicketsFor({ seats_available: 3 })).toBe(3);
    expect(maxTicketsFor({ seats_available: 40 })).toBe(10);
    expect(maxTicketsFor({ seats_available: 0 })).toBe(0);
  });
});
