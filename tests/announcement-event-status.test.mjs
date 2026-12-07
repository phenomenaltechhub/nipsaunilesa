import assert from "node:assert/strict";
import test from "node:test";
import {
  getAnnouncementEventStatus,
  getNextEventStatusChange,
} from "../app/announcements/event-status-logic.ts";

test("classifies future and past events", () => {
  const schedule = { eventDate: "10th December 2026", eventTime: "11:00AM" };
  assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-10T08:59:59Z")), "Upcoming");
  assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-10T10:00:00Z")), "Ongoing");
  assert.equal(
    getAnnouncementEventStatus({ eventDate: "1st December 2026" }, new Date("2026-12-02T00:00:00Z")),
    "Concluded",
  );
});

test("keeps a single-day event ongoing until its scheduled Lagos day ends", () => {
  const schedule = { eventDate: "7th December 2026", eventTime: "11:00AM" };
  assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-07T09:59:59Z")), "Upcoming");
  assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-07T10:00:00Z")), "Ongoing");
  assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-07T22:59:59Z")), "Ongoing");
  assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-07T23:00:00Z")), "Concluded");
});

test("classifies multi-day events using their end date and time", () => {
  const schedule = {
    eventDate: "10th December 2026",
    eventTime: "9:00 AM",
    eventEndDate: "12th December 2026",
    eventEndTime: "5:00 PM",
  };
  assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-11T12:00:00Z")), "Ongoing");
  assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-12T16:00:00Z")), "Ongoing");
  assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-12T16:00:00.001Z")), "Concluded");
});

test("uses Lagos midnight boundaries for date-only events", () => {
  const schedule = { eventDate: "2026-12-07" };
  assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-06T22:59:59Z")), "Upcoming");
  assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-06T23:00:00Z")), "Ongoing");
  assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-07T23:00:00Z")), "Concluded");
});

test("returns no status for missing, invalid, or reversed event dates", () => {
  for (const schedule of [
    { eventDate: "" },
    { eventDate: "31st February 2026" },
    { eventDate: "7th December 2026", eventTime: "25:00" },
    { eventDate: "12th December 2026", eventEndDate: "10th December 2026" },
  ]) {
    assert.equal(getAnnouncementEventStatus(schedule, new Date("2026-12-01T00:00:00Z")), null);
    assert.equal(getNextEventStatusChange(schedule, new Date("2026-12-01T00:00:00Z")), null);
  }
});

test("returns the next status transition boundary", () => {
  const schedule = { eventDate: "7th December 2026" };
  assert.equal(
    getNextEventStatusChange(schedule, new Date("2026-12-06T22:00:00Z")),
    new Date("2026-12-06T23:00:00Z").getTime(),
  );
  assert.equal(getNextEventStatusChange(schedule, new Date("2026-12-07T12:00:00Z")), new Date("2026-12-07T23:00:00Z").getTime());
  assert.equal(getNextEventStatusChange(schedule, new Date("2026-12-08T00:00:00Z")), null);
});
