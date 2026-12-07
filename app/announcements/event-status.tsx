"use client";

import { useEffect, useState } from "react";

type EventStatus = "Upcoming" | "Today" | "Past";

function getLagosDateKey(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function getEventDateKey(eventDate: string) {
  const match = eventDate.trim().match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\s+(\d{4})$/i);
  if (!match) return null;

  const [, day, monthName, year] = match;
  const month = new Date(`${monthName} 1, 2000`).getMonth();
  if (Number.isNaN(month)) return null;

  return `${year}-${String(month + 1).padStart(2, "0")}-${String(Number(day)).padStart(2, "0")}`;
}

function calculateStatus(eventDate: string, now: Date): EventStatus | null {
  const eventDateKey = getEventDateKey(eventDate);
  if (!eventDateKey) return null;

  const todayKey = getLagosDateKey(now);
  if (eventDateKey < todayKey) return "Past";
  if (eventDateKey > todayKey) return "Upcoming";
  return "Today";
}

export default function AnnouncementEventStatus({ eventDate }: { eventDate: string }) {
  const [status, setStatus] = useState<EventStatus | null>(null);

  useEffect(() => {
    const updateStatus = () => setStatus(calculateStatus(eventDate, new Date()));
    updateStatus();
    const intervalId = window.setInterval(updateStatus, 60_000);
    return () => window.clearInterval(intervalId);
  }, [eventDate]);

  if (!status) return null;

  return (
    <span className="announcement-status announcement-event-status" data-status={status.toLowerCase()}>
      Event status · {status}
    </span>
  );
}
