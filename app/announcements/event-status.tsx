"use client";

import { useEffect, useState } from "react";
import {
  getAnnouncementEventStatus,
  getNextEventStatusChange,
  type EventSchedule,
  type EventStatus,
} from "./event-status-logic";

type AnnouncementEventStatusProps = EventSchedule;

const statusText: Record<EventStatus, string> = {
  Upcoming: "event has not started",
  Ongoing: "event is currently taking place",
  Concluded: "event has ended",
};

export default function AnnouncementEventStatus(schedule: AnnouncementEventStatusProps) {
  const [status, setStatus] = useState<EventStatus | null>(null);

  useEffect(() => {
    let timeoutId: number | undefined;

    const updateStatus = () => {
      const now = new Date();
      setStatus(getAnnouncementEventStatus(schedule, now));
      const nextChange = getNextEventStatusChange(schedule, now);
      if (nextChange !== null) {
        timeoutId = window.setTimeout(
          updateStatus,
          Math.min(Math.max(nextChange - now.getTime(), 1), 2_147_483_647),
        );
      }
    };

    updateStatus();
    return () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [schedule.eventDate, schedule.eventTime, schedule.eventEndDate, schedule.eventEndTime]);

  if (!status) return null;

  return (
    <span className="announcement-status announcement-event-status" data-status={status.toLowerCase()}>
      Event status · {status} — {statusText[status]}
    </span>
  );
}
