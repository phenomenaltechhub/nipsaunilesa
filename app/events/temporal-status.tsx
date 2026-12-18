"use client";

import { useEffect, useState } from "react";
import {
  getEventTemporalStatus,
  getNextEventTemporalStatusChange,
} from "./temporal-status-logic";

type EventTemporalStatusProps = {
  date: string;
  initialStatus: string;
};

export default function EventTemporalStatus({ date, initialStatus }: EventTemporalStatusProps) {
  const [status, setStatus] = useState(initialStatus);

  useEffect(() => {
    let timeoutId: number | undefined;

    const updateStatus = () => {
      const now = new Date();
      setStatus(getEventTemporalStatus({ date }, now));
      const nextChange = getNextEventTemporalStatusChange({ date }, now);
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
  }, [date]);

  return <span>{status}</span>;
}
