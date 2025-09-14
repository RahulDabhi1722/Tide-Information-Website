// Helper for timezone handling
const { DateTime } = require("luxon");

exports.getLocalTime = (utcDate, timezone) => {
  return DateTime.fromISO(utcDate, { zone: "utc" }).setZone(timezone).toISO();
};
