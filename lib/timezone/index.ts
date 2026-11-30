export interface TimezoneOption {
  value: string;
  label: string;
  region: string;
}

export const SUPPORTED_TIMEZONES: TimezoneOption[] = [
  { value: "Asia/Kolkata", label: "India Standard Time (IST) — Asia/Kolkata", region: "India" },
  { value: "Europe/London", label: "United Kingdom (GMT/BST) — Europe/London", region: "UK" },
  { value: "America/New_York", label: "US Eastern (EST/EDT) — America/New_York", region: "USA / Canada" },
  { value: "America/Chicago", label: "US Central (CST/CDT) — America/Chicago", region: "USA / Canada" },
  { value: "America/Denver", label: "US Mountain (MST/MDT) — America/Denver", region: "USA / Canada" },
  { value: "America/Los_Angeles", label: "US Pacific (PST/PDT) — America/Los_Angeles", region: "USA / Canada" },
  { value: "America/Toronto", label: "Canada Eastern — America/Toronto", region: "Canada" },
  { value: "Asia/Dubai", label: "UAE (GST) — Asia/Dubai", region: "UAE" },
  { value: "Asia/Riyadh", label: "Saudi Arabia (AST) — Asia/Riyadh", region: "Saudi Arabia" },
  { value: "Australia/Sydney", label: "Australia Eastern (AEST/AEDT) — Australia/Sydney", region: "Australia" },
  { value: "Australia/Melbourne", label: "Australia Melbourne — Australia/Melbourne", region: "Australia" },
  { value: "Australia/Perth", label: "Australia Western (AWST) — Australia/Perth", region: "Australia" },
  { value: "Asia/Karachi", label: "Pakistan (PKT) — Asia/Karachi", region: "South Asia" },
  { value: "Asia/Dhaka", label: "Bangladesh (BST) — Asia/Dhaka", region: "South Asia" },
  { value: "Asia/Singapore", label: "Singapore (SGT) — Asia/Singapore", region: "Southeast Asia" },
  { value: "Asia/Kuala_Lumpur", label: "Malaysia (MYT) — Asia/Kuala_Lumpur", region: "Southeast Asia" },
  { value: "Europe/Paris", label: "Central European — Europe/Paris", region: "Europe" },
  { value: "Africa/Cairo", label: "Egypt — Africa/Cairo", region: "Middle East" },
  { value: "UTC", label: "Coordinated Universal Time (UTC)", region: "Global" },
];

export function isValidTimezone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function detectBrowserTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isValidTimezone(tz) ? tz : "UTC";
  } catch {
    return "UTC";
  }
}

/**
 * Formats a UTC ISO timestamp in the specified IANA timezone (DST-aware).
 */
export function formatInTimezone(
  utcDate: string | Date,
  timezone: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  }
): string {
  const date = typeof utcDate === "string" ? new Date(utcDate) : utcDate;
  const safeTz = isValidTimezone(timezone) ? timezone : "UTC";
  return new Intl.DateTimeFormat("en-US", {
    ...options,
    timeZone: safeTz,
  }).format(date);
}

/**
 * Converts a local date + time (YYYY-MM-DD, HH:mm) in a given IANA timezone
 * into a UTC ISO string, properly accounting for Daylight Saving Time.
 */
export function localDateTimeToUtcIso(
  dateStr: string,
  timeStr: string,
  timezone: string
): string {
  const safeTz = isValidTimezone(timezone) ? timezone : "UTC";
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = timeStr.split(":").map(Number);

  // Initial UTC guess
  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));

  // Find offset of safeTz at utcGuess
  const tzParts = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(utcGuess);

  const getPart = (type: string) =>
    Number(tzParts.find((p) => p.type === type)?.value ?? 0);

  const tzAsUtc = Date.UTC(
    getPart("year"),
    getPart("month") - 1,
    getPart("day"),
    getPart("hour") === 24 ? 0 : getPart("hour"),
    getPart("minute"),
    getPart("second")
  );

  const offsetMs = tzAsUtc - utcGuess.getTime();
  const actualUtc = new Date(utcGuess.getTime() - offsetMs);
  return actualUtc.toISOString();
}

export function getTimezoneOffsetLabel(timezone: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      timeZoneName: "shortOffset",
    }).formatToParts(new Date());
    return parts.find((p) => p.type === "timeZoneName")?.value ?? timezone;
  } catch {
    return timezone;
  }
}
