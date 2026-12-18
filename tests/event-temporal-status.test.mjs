import assert from "node:assert/strict";
import test from "node:test";
import {
  getEventTemporalStatus,
  getNextEventTemporalStatusChange,
} from "../app/events/temporal-status-logic.ts";

test("event status remains Upcoming through the scheduled date and transitions to Past at Lagos midnight", () => {
  const event = { date: "07 May 2026" };
  assert.equal(getEventTemporalStatus(event, new Date("2026-05-06T22:59:59Z")), "Upcoming");
  assert.equal(getEventTemporalStatus(event, new Date("2026-05-06T23:00:00Z")), "Upcoming");
  assert.equal(getEventTemporalStatus(event, new Date("2026-05-07T22:59:59Z")), "Upcoming");
  assert.equal(getEventTemporalStatus(event, new Date("2026-05-07T23:00:00Z")), "Past");
  assert.equal(
    getNextEventTemporalStatusChange(event, new Date("2026-05-07T12:00:00Z")),
    new Date("2026-05-07T23:00:00Z").getTime(),
  );
  assert.equal(getNextEventTemporalStatusChange(event, new Date("2026-05-08T00:00:00Z")), null);
});

test("multi-day event status uses the final day of its date range", () => {
  const event = { date: "19–24 October 2026" };
  assert.equal(getEventTemporalStatus(event, new Date("2026-10-19T00:00:00Z")), "Upcoming");
  assert.equal(getEventTemporalStatus(event, new Date("2026-10-24T22:59:59Z")), "Upcoming");
  assert.equal(getEventTemporalStatus(event, new Date("2026-10-24T23:00:00Z")), "Past");
  assert.equal(
    getNextEventTemporalStatusChange(event, new Date("2026-10-24T12:00:00Z")),
    new Date("2026-10-24T23:00:00Z").getTime(),
  );
});

test("invalid event dates and invalid current times do not produce a Past status", () => {
  assert.equal(getEventTemporalStatus({ date: "31 February 2026" }, new Date("2026-03-01T00:00:00Z")), "Upcoming");
  assert.equal(getEventTemporalStatus({ date: "07 May 2026" }, new Date(Number.NaN)), "Upcoming");
  assert.equal(getNextEventTemporalStatusChange({ date: "invalid" }, new Date("2026-01-01T00:00:00Z")), null);
});
