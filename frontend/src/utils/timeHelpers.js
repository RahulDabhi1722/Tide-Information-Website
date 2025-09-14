import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);
import { DateTime } from "luxon";

// Format ISO time to local string
export function formatLocalTime(isoString, tz = "local") {
  if (tz === "local") {
    return dayjs(isoString).format("YYYY-MM-DD HH:mm");
  }
  return dayjs(isoString).tz(tz).format("YYYY-MM-DD HH:mm");
}

// Countdown until next event (returns {hours, minutes, seconds})
export function getCountdown(targetIso) {
  const now = DateTime.local();
  const target = DateTime.fromISO(targetIso);
  const diff = target.diff(now, ["hours", "minutes", "seconds"]).toObject();
  return {
    hours: Math.max(0, Math.floor(diff.hours || 0)),
    minutes: Math.max(0, Math.floor(diff.minutes || 0)),
    seconds: Math.max(0, Math.floor(diff.seconds || 0)),
  };
}

// Format countdown as string
export function formatCountdown(countdown) {
  return `${countdown.hours}h ${countdown.minutes}m ${countdown.seconds}s`;
}
