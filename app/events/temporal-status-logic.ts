function parseCalendarDate(day: string, monthName: string, year: string) {
  const month = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december",
  ].indexOf(monthName.toLowerCase());
  if (month === -1) return null;

  const date = new Date(Date.UTC(Number(year), month, Number(day)));
  if (date.getUTCFullYear() !== Number(year)
    || date.getUTCMonth() !== month
    || date.getUTCDate() !== Number(day)) {
    return null;
  }
  return date;
}

function parseEventDate(date: string) {
  const normalized = date.trim();
  if (!normalized) return null;

  const rangeMatch = normalized.match(/^(\d{1,2})\s*[–-]\s*(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (rangeMatch) {
    const [, startDay, endDay, monthName, year] = rangeMatch;
    const startDate = parseCalendarDate(startDay, monthName, year);
    const endDate = parseCalendarDate(endDay, monthName, year);
    if (!startDate || !endDate || endDate < startDate) return null;
    return endDate;
  }

  const singleMatch = normalized.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (singleMatch) {
    const [, day, monthName, year] = singleMatch;
    return parseCalendarDate(day, monthName, year);
  }

  const fallback = new Date(normalized);
  if (Number.isNaN(fallback.getTime())) return null;
  return new Date(Date.UTC(fallback.getUTCFullYear(), fallback.getUTCMonth(), fallback.getUTCDate()));
}

const lagosDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function getLagosDateKey(date: Date) {
  const parts = Object.fromEntries(
    lagosDateFormatter.formatToParts(date).map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function getLagosMidnightTimestamp(date: Date) {
  const expectedLocalTime = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  let timestamp = expectedLocalTime;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = Object.fromEntries(
      lagosDateFormatter.formatToParts(timestamp).map((part) => [part.type, Number(part.value)]),
    );
    const actualLocalTime = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    timestamp += expectedLocalTime - actualLocalTime;
  }

  return timestamp;
}

export function getEventTemporalStatus(event: { date: string }, now = new Date()) {
  const endDate = parseEventDate(event.date);
  if (!endDate || !Number.isFinite(now.getTime())) return "Upcoming";

  return getLagosDateKey(now) > endDate.toISOString().slice(0, 10) ? "Past" : "Upcoming";
}

export function getNextEventTemporalStatusChange(event: { date: string }, now = new Date()) {
  const endDate = parseEventDate(event.date);
  if (!endDate || !Number.isFinite(now.getTime())
    || getLagosDateKey(now) > endDate.toISOString().slice(0, 10)) {
    return null;
  }

  const dayAfterEnd = new Date(endDate);
  dayAfterEnd.setUTCDate(dayAfterEnd.getUTCDate() + 1);
  return getLagosMidnightTimestamp(dayAfterEnd);
}
