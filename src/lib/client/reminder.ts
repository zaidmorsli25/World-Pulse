/** A daily repeating calendar event that links back to the game: a reminder that needs no notification permission. */
export function reminderFile(time: string, origin: string): string {
  const [h, m] = time.split(":").map(Number);
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const start = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//WorldPulse//Daily reminder//EN", "BEGIN:VEVENT", `UID:worldpulse-daily-${Date.now()}@worldpulse`, `DTSTAMP:${start}`, `DTSTART:${start}`, "DURATION:PT10M", "RRULE:FREQ=DAILY", "SUMMARY:WorldPulse: today's mission", `DESCRIPTION:A few minutes to understand today's news. ${origin}`, `URL:${origin}`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:WorldPulse: today's mission", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
