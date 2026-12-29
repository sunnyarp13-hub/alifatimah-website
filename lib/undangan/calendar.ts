/** Waktu acara dari tanggal dan teks jam bebas, misalnya "08.00 - 09.00 WIB". */
export function eventStart(date: string, time: string) {
  const [, h = "", m = ""] = /(\d{1,2})[.:](\d{2})/.exec(time) ?? [];
  const zone = /\bWITA\b/i.test(time) ? "+08:00" : /\bWIT\b/i.test(time) ? "+09:00" : "+07:00";
  const clock = h && Number(h) < 24 && Number(m) < 60 ? `${h.padStart(2, "0")}:${m}` : "08:00";
  const start = new Date(`${date}T${clock}:00${zone}`);
  return Number.isNaN(start.getTime()) ? null : start;
}

/** Jam selesai diambil dari jam kedua di teks. Tanpa jam selesai yang masuk akal: 3 jam. */
export function eventEnd(start: Date, time: string) {
  const [from, to] = [...time.matchAll(/(\d{1,2})[.:](\d{2})/g)].map(([, h, m]) => (Number(h) < 24 && Number(m) < 60 ? Number(h) * 60 + Number(m) : NaN));
  const minutes = to - from;
  return new Date(start.getTime() + (minutes > 0 ? minutes : 180) * 60_000);
}

type Event = { title: string; start: Date; end: Date; place: string; url: string };
const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
const escape = (v: string) => v.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

/** Berkas .ics untuk kalender iPhone dan aplikasi kalender lain. */
export const ics = ({ title, start, end, place, url }: Event) =>
  ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Alifatimah//Undangan//ID", "BEGIN:VEVENT", `UID:${stamp(start)}-${encodeURIComponent(url)}`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${escape(title)}`, `LOCATION:${escape(place)}`, `DESCRIPTION:${escape(url)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");

export const googleCalendar = ({ title, start, end, place, url }: Event) =>
  `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${stamp(start)}/${stamp(end)}`, location: place, details: url })}`;
