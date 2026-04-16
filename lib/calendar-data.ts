// ── Flight & Travel Data ──────────────────────────────────────────────
export type Flight = {
  id: string;
  who: string[];
  label: string;
  detail: string;
  day: string; // YYYY-MM-DD
  slot: TimeSlot;
  locked: boolean;
};

export type Meeting = {
  id: string;
  label: string;
  day: string;
  startHour: number; // 24h decimal, e.g. 9.5 = 9:30
  endHour: number;
  slot: TimeSlot;
  movable: boolean;
};

export type TimeSlot = "morning" | "afternoon" | "evening" | "night";

export const TIME_SLOTS: { key: TimeSlot; label: string; startHour: number; endHour: number }[] = [
  { key: "morning", label: "Morning", startHour: 8, endHour: 12 },
  { key: "afternoon", label: "Afternoon", startHour: 12, endHour: 17 },
  { key: "evening", label: "Evening", startHour: 17, endHour: 21 },
  { key: "night", label: "Night", startHour: 21, endHour: 25 }, // 25 = 1am
];

export const PX_PER_HOUR = 36;

// ── Trip dates ───────────────────────────────────────────────────────
export const TRIP_START = "2026-03-06";
export const TRIP_END = "2026-03-21";

export function getTripDays(): string[] {
  const days: string[] = [];
  const d = new Date(TRIP_START + "T00:00:00");
  const end = new Date(TRIP_END + "T00:00:00");
  while (d <= end) {
    days.push(d.toISOString().slice(0, 10));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

export function formatDay(iso: string): string {
  const d = new Date(iso + "T12:00:00");
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return `${days[d.getDay()]} ${d.getMonth() + 1}/${d.getDate()}`;
}

export function getDayOfWeek(iso: string): string {
  const d = new Date(iso + "T12:00:00");
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];
}

// ── Who's in town ────────────────────────────────────────────────────
export type PersonPresence = {
  key: string;
  label: string;
  color: string;
  arriveDate: string;
  arriveEffective: TimeSlot; // first usable slot
  departDate: string;
  departEffective: TimeSlot; // last usable slot
};

export const people: PersonPresence[] = [
  { key: "leslie", label: "Leslie", color: "#a855f7", arriveDate: "2026-03-06", arriveEffective: "night", departDate: "2026-03-21", departEffective: "morning" },
  { key: "ed", label: "Ed", color: "#ec4899", arriveDate: "2026-03-06", arriveEffective: "night", departDate: "2026-03-21", departEffective: "morning" },
  { key: "gabriel", label: "Gabriel", color: "#3b82f6", arriveDate: "2026-03-06", arriveEffective: "night", departDate: "2026-03-15", departEffective: "morning" },
  { key: "charlie", label: "Charlie", color: "#22c55e", arriveDate: "2026-03-13", arriveEffective: "night", departDate: "2026-03-21", departEffective: "morning" },
];

const slotOrder: Record<TimeSlot, number> = { morning: 0, afternoon: 1, evening: 2, night: 3 };

export function whoIsHere(day: string, slot: TimeSlot): PersonPresence[] {
  return people.filter((p) => {
    if (day < p.arriveDate || day > p.departDate) return false;
    if (day === p.arriveDate && slotOrder[slot] < slotOrder[p.arriveEffective]) return false;
    if (day === p.departDate && slotOrder[slot] > slotOrder[p.departEffective]) return false;
    return true;
  });
}

// ── Flights ──────────────────────────────────────────────────────────
export const flights: Flight[] = [
  {
    id: "flight-le-out",
    who: ["leslie", "ed"],
    label: "✈ Leslie & Ed arrive",
    detail: "UA 817 · SFO → MEX · Depart 1:15 PM, Arrive 7:35 PM",
    day: "2026-03-06",
    slot: "evening",
    locked: true,
  },
  {
    id: "flight-gabe-out",
    who: ["gabriel"],
    label: "✈ Gabriel arrives",
    detail: "AM 687 · ORD → MEX · Depart 3:00 PM, Arrive 7:40 PM",
    day: "2026-03-06",
    slot: "evening",
    locked: true,
  },
  {
    id: "flight-charlie-out",
    who: ["charlie"],
    label: "✈ Charlie arrives",
    detail: "UA 2194 + UA 1028 · BWI → IAH → MEX · Depart 12:40 PM, Arrive 5:55 PM (~7 PM effective)",
    day: "2026-03-13",
    slot: "evening",
    locked: true,
  },
  {
    id: "flight-gabe-return",
    who: ["gabriel"],
    label: "✈ Gabriel departs",
    detail: "UA 474 · MEX → ORD · Depart 1:40 PM",
    day: "2026-03-15",
    slot: "afternoon",
    locked: true,
  },
  {
    id: "flight-le-return",
    who: ["leslie", "ed"],
    label: "✈ Leslie & Ed depart",
    detail: "UA 718 · MEX → SFO · Depart 12:50 PM, Arrive 4:49 PM",
    day: "2026-03-21",
    slot: "afternoon",
    locked: true,
  },
  {
    id: "flight-charlie-return",
    who: ["charlie"],
    label: "✈ Charlie departs",
    detail: "UA 1091 + UA 2682 · MEX → IAH → BWI · Depart 11:25 AM, Arrive 10:30 PM",
    day: "2026-03-21",
    slot: "morning",
    locked: true,
  },
];

// ── Work Meetings ────────────────────────────────────────────────────
export const meetings: Meeting[] = [
  // Mar 10 (Tue)  { id: "mtg-ashley-10", label: "1:1", day: "2026-03-10", startHour: 9.5, endHour: 10.25, slot: "morning", movable: true },
  { id: "mtg-aura-10", label: "Weekly team sync", day: "2026-03-10", startHour: 10.25, endHour: 10.75, slot: "morning", movable: true },
  // Mar 11 (Wed)  { id: "mtg-darrow-11", label: "Team sync", day: "2026-03-11", startHour: 9, endHour: 10, slot: "morning", movable: true },
  { id: "mtg-arpa-11", label: "Work hold", day: "2026-03-11", startHour: 10, endHour: 11, slot: "morning", movable: true },
  { id: "mtg-shahar-11", label: "1:1", day: "2026-03-11", startHour: 10.5, endHour: 11.25, slot: "morning", movable: true },
  { id: "mtg-hold-11", label: "Work hold", day: "2026-03-11", startHour: 11.5, endHour: 12.25, slot: "morning", movable: true },
  // Mar 12 (Thu)  { id: "mtg-alon-12", label: "1:1", day: "2026-03-12", startHour: 9, endHour: 10, slot: "morning", movable: true },
  { id: "mtg-idan-12", label: "1:1", day: "2026-03-12", startHour: 10.5, endHour: 11.25, slot: "morning", movable: true },
  { id: "mtg-duckbill-12", label: "Team sync", day: "2026-03-12", startHour: 12.5, endHour: 13.5, slot: "afternoon", movable: true },
  { id: "mtg-andrew-12", label: "1:1", day: "2026-03-12", startHour: 14, endHour: 14.75, slot: "afternoon", movable: true },
  // Mar 17 (Tue)  { id: "mtg-eric-17", label: "1:1", day: "2026-03-17", startHour: 9.5, endHour: 10.25, slot: "morning", movable: true },
  { id: "mtg-aura-17", label: "Weekly team sync", day: "2026-03-17", startHour: 10.25, endHour: 10.75, slot: "morning", movable: true },
  { id: "mtg-ashley-17", label: "1:1", day: "2026-03-17", startHour: 10.75, endHour: 11.5, slot: "morning", movable: true },
  // Mar 18 (Wed)  { id: "mtg-darrow-18", label: "Team sync", day: "2026-03-18", startHour: 9, endHour: 10, slot: "morning", movable: true },
  { id: "mtg-warren-18", label: "1:1", day: "2026-03-18", startHour: 10.5, endHour: 11.25, slot: "morning", movable: true },
  { id: "mtg-mathew-18", label: "1:1", day: "2026-03-18", startHour: 13, endHour: 13.75, slot: "afternoon", movable: true },
  { id: "mtg-product-18", label: "Team sync", day: "2026-03-18", startHour: 14.5, endHour: 15, slot: "afternoon", movable: true },
  // Mar 19 (Thu)  { id: "mtg-alon-19", label: "1:1", day: "2026-03-19", startHour: 9, endHour: 10, slot: "morning", movable: true },
  { id: "mtg-andrew-19", label: "1:1", day: "2026-03-19", startHour: 10.5, endHour: 11.25, slot: "morning", movable: true },
  { id: "mtg-duckbill-19", label: "Team sync", day: "2026-03-19", startHour: 12.5, endHour: 13.5, slot: "afternoon", movable: true },
];

// ── Activity Config for Calendar ─────────────────────────────────────
export type ActivityConfig = {
  id: string;
  defaultDurationHours: number;
  allowedSlots: TimeSlot[];
  allowedDays?: string[]; // specific ISO dates, undefined = any day
  allowedDaysOfWeek?: string[]; // e.g. ["Sat", "Wed", "Sun"]
  isFullDay?: boolean;
};

export const activityConfigs: ActivityConfig[] = [
  // DATE-SPECIFIC
  { id: "vivelatino", defaultDurationHours: 8, allowedSlots: ["afternoon", "evening", "night"], allowedDays: ["2026-03-14", "2026-03-15"] },
  { id: "equinox", defaultDurationHours: 8, allowedSlots: ["morning", "afternoon"], allowedDays: ["2026-03-20"], isFullDay: true },
  { id: "bazarsabado", defaultDurationHours: 3, allowedSlots: ["morning", "afternoon"], allowedDaysOfWeek: ["Sat"] },
  { id: "monarchs", defaultDurationHours: 10, allowedSlots: ["morning", "afternoon"], isFullDay: true },
  { id: "ballet", defaultDurationHours: 2.5, allowedSlots: ["evening"], allowedDaysOfWeek: ["Wed", "Sun"] },

  // MUSEUMS
  { id: "soumaya", defaultDurationHours: 2, allowedSlots: ["morning", "afternoon"] },
  { id: "dolores", defaultDurationHours: 3, allowedSlots: ["morning", "afternoon"] },
  { id: "chapultepec", defaultDurationHours: 2.5, allowedSlots: ["morning", "afternoon"] },
  { id: "antropologia", defaultDurationHours: 4, allowedSlots: ["morning", "afternoon"] },
  { id: "tamayo", defaultDurationHours: 2, allowedSlots: ["morning", "afternoon"] },
  { id: "bellasartes", defaultDurationHours: 2, allowedSlots: ["morning", "afternoon"] },

  // SIGHTSEEING & DAY TRIPS
  { id: "centro", defaultDurationHours: 4, allowedSlots: ["morning", "afternoon"] },
  { id: "coyoacan", defaultDurationHours: 4, allowedSlots: ["morning", "afternoon"] },
  { id: "teotihuacan", defaultDurationHours: 8, allowedSlots: ["morning", "afternoon"], isFullDay: true },
  { id: "puebla", defaultDurationHours: 10, allowedSlots: ["morning", "afternoon"], isFullDay: true },

  // FOOD & MARKETS
  { id: "foodtour", defaultDurationHours: 3.5, allowedSlots: ["morning", "afternoon"] },
  { id: "markets", defaultDurationHours: 3, allowedSlots: ["morning", "afternoon"] },
  { id: "cooking", defaultDurationHours: 4, allowedSlots: ["morning", "afternoon"] },
  { id: "cantinas", defaultDurationHours: 3, allowedSlots: ["afternoon", "evening"] },

  // ACTIVE & OUTDOORS
  { id: "xochimilco", defaultDurationHours: 5, allowedSlots: ["morning", "afternoon"] },
  { id: "balloon", defaultDurationHours: 4, allowedSlots: ["morning"] },

  // NIGHTLIFE
  { id: "lucha", defaultDurationHours: 3, allowedSlots: ["evening", "night"] },
  { id: "clubs", defaultDurationHours: 4, allowedSlots: ["night"] },
  { id: "livemusic", defaultDurationHours: 3, allowedSlots: ["evening", "night"] },

  // SHOPPING
  { id: "craftmarkets", defaultDurationHours: 2, allowedSlots: ["morning", "afternoon"] },
  { id: "vintage", defaultDurationHours: 2, allowedSlots: ["morning", "afternoon"] },
  { id: "design", defaultDurationHours: 2, allowedSlots: ["morning", "afternoon"] },
];

export function getActivityConfig(id: string): ActivityConfig | undefined {
  return activityConfigs.find((c) => c.id === id);
}

export function canPlaceActivity(config: ActivityConfig, day: string, slot: TimeSlot): boolean {
  if (!config.allowedSlots.includes(slot)) return false;
  if (config.allowedDays && !config.allowedDays.includes(day)) return false;
  if (config.allowedDaysOfWeek && !config.allowedDaysOfWeek.includes(getDayOfWeek(day))) return false;
  return true;
}

// ── Custom Items (dinner reservations, etc.) ────────────────────────
export type CustomItem = {
  id: string;
  label: string;
  detail?: string;
  day: string;
  slot: TimeSlot;
  durationHours: number;
  color?: string; // optional custom color
};

// ── Calendar Placement (persisted) ───────────────────────────────────
export type CalendarPlacement = {
  activityId: string;
  day: string;
  slot: TimeSlot;
  durationHours: number; // overridable
};
