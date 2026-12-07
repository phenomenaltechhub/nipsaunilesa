export type EventStatus = "Upcoming" | "Ongoing" | "Concluded";

export type EventSchedule = {
  eventDate: string;
  eventTime?: string;
  eventEndDate?: string;
  eventEndTime?: string;
};

const TIME_ZONE = "Africa/Lagos";
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function parseEventDate(value: string) {
  const input = value.trim();
  const isoMatch = input.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const textMatch = input.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\s+(\d{4})$/i);
  let year: number;
  let month: number;
  let day: number;

  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else if (textMatch) {
    day = Number(textMatch[1]);
    year = Number(textMatch[3]);
    const monthName = textMatch[2].toLowerCase();
    month = [
      "january", "february", "march", "april", "may", "june",
      "july", "august", "september", "october", "november", "december",
    ].indexOf(monthName) + 1;
  } else {
    return null;
  }

  if (!month || month < 1 || month > 12 || day < 1 || year < 1) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    return null;
  }

  return { year, month, day };
}

function parseEventTime(value?: string) {
  if (value === undefined || value.trim() === "") return { hour: 0, minute: 0, second: 0 };

  const match = value.trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!match) return null;

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3] ?? 0);
  const meridiem = match[4]?.toUpperCase();

  if (minute > 59 || second > 59) return null;
  if (meridiem) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (meridiem === "PM" ? 12 : 0);
  } else if (hour > 23) {
    return null;
  }

  return { hour, minute, second };
}

function localDateTimeToTimestamp(
  date: { year: number; month: number; day: number },
  time: { hour: number; minute: number; second: number },
) {
  const expectedLocalTime = Date.UTC(date.year, date.month - 1, date.day, time.hour, time.minute, time.second);
  let timestamp = expectedLocalTime;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = Object.fromEntries(dateFormatter.formatToParts(timestamp).map((part) => [part.type, Number(part.value)]));
    const actualLocalTime = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    timestamp += expectedLocalTime - actualLocalTime;
  }

  return timestamp;
}

function getEventBounds(schedule: EventSchedule) {
  const startDate = parseEventDate(schedule.eventDate);
  const startTime = parseEventTime(schedule.eventTime);
  const endDate = schedule.eventEndDate ? parseEventDate(schedule.eventEndDate) : startDate;
  const endTime = parseEventTime(schedule.eventEndTime);

  if (!startDate || !startTime || !endDate || !endTime) return null;

  const start = localDateTimeToTimestamp(startDate, startTime);
  let endExclusive: number;

  if (schedule.eventEndTime?.trim()) {
    endExclusive = localDateTimeToTimestamp(endDate, endTime) + 1;
  } else {
    const dayAfterEnd = new Date(Date.UTC(endDate.year, endDate.month - 1, endDate.day + 1));
    endExclusive = localDateTimeToTimestamp(
      { year: dayAfterEnd.getUTCFullYear(), month: dayAfterEnd.getUTCMonth() + 1, day: dayAfterEnd.getUTCDate() },
      { hour: 0, minute: 0, second: 0 },
    );
  }

  return start < endExclusive ? { start, endExclusive } : null;
}

export function getAnnouncementEventStatus(schedule: EventSchedule, now: Date): EventStatus | null {
  const bounds = getEventBounds(schedule);
  if (!bounds || !Number.isFinite(now.getTime())) return null;

  if (now.getTime() < bounds.start) return "Upcoming";
  if (now.getTime() < bounds.endExclusive) return "Ongoing";
  return "Concluded";
}

export function getNextEventStatusChange(schedule: EventSchedule, now: Date) {
  const bounds = getEventBounds(schedule);
  if (!bounds || !Number.isFinite(now.getTime())) return null;

  if (now.getTime() < bounds.start) return bounds.start;
  if (now.getTime() < bounds.endExclusive) return bounds.endExclusive;
  return null;
}
