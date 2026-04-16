# How to adapt this app to your trip

This file is a **template prompt** for Claude Code. To use it:

1. Fill in the **"Your trip info"** section below with your actual trip details.
2. Copy everything from `---BEGIN PROMPT---` to `---END PROMPT---`.
3. Paste it into Claude Code (with this repo open as the working directory).
4. Claude will update every file that needs to change.

---

---BEGIN PROMPT---

You are adapting this trip-planning app to my trip. The repo is currently configured for a Mexico City trip in March 2026. I want you to replace all that content with mine, end-to-end, so when I run the app I see **my** destination, **my** people, **my** activities, **my** dates — with no trace of the Mexico City setup.

## Your trip info

Replace each bracketed `[...]` below with my actual details. If a section doesn't apply, write `none`.

**Destination:** [e.g., Tokyo]
**Neighborhood / basecamp:** [e.g., Shibuya — shown on the home page subtitle]
**Trip start date (YYYY-MM-DD):** [e.g., 2026-06-10]
**Trip end date (YYYY-MM-DD):** [e.g., 2026-06-22]

**People going** (these are both the voters AND the travelers on the calendar):
For each person: name, arrival date, arrival time-of-day (morning/afternoon/evening/night), departure date, departure time-of-day, preferred color (CSS hex like `#a855f7`). "Time-of-day" means the first/last slot they're usable — e.g., if someone lands at 9 PM, their arrival time-of-day is `night`.

- [e.g., Alex — arriving 2026-06-10 evening, departing 2026-06-22 morning, `#a855f7`]
- [e.g., Jamie — arriving 2026-06-12 night, departing 2026-06-20 afternoon, `#ec4899`]

**Flights (optional):**
For each flight: who's on it (names), airline + flight number, route, depart + arrive times, date.

- [e.g., Alex — UA 100 · SFO → NRT · depart 1:00 PM, arrive 5:30 PM next day · 2026-06-10]
- [or write `none`]

**Work meetings during the trip (optional):**
Any recurring work calls that should appear as blocks on the calendar. For each: label, date, start hour (24h decimal — e.g. `9.5` = 9:30 AM), end hour, whether it's movable.

- [e.g., Team standup — 2026-06-15, 9.0–9.5, movable]
- [or write `none`]

**Categories of activities:**
Either say `keep the existing categories` if the defaults (Date-Specific, Museums, Sightseeing, Food & Markets, Active, Nightlife, Shopping) work, OR list your own. For each custom category: `key` (short, lowercase, no spaces), `label` (display name), `color` (dark text hex), `bg` (light background hex).

- [e.g., keep the existing categories]

**Activities to vote on:**
List every activity you want people to rate. For each:
- **name** and **1-sentence description**
- **category** (one of the keys above)
- **duration in hours** (typical time it takes — used for the calendar grid)
- **allowed time slots** — any of: morning (8am–12pm), afternoon (12–5pm), evening (5–9pm), night (9pm–1am). Most things are morning/afternoon.
- **optional:** specific dates only (e.g., festival on 2026-06-14), or allowed days of the week (e.g., Saturdays only), or full-day
- **optional:** `book ahead` flag (shown as a red pill in the UI for things needing reservations/tickets)
- **optional:** URL

Examples:

- [teamLab Planets — immersive digital art museum. Category: museums. 3h. morning/afternoon. URL: https://planets.teamlab.art/tokyo/]
- [Tsukiji outer market food tour — guided walk through the old fish market. Category: food. 3h. morning only. book ahead. URL: ...]
- [Fuji Rock Festival — multi-day music festival. Category: datespecific. 10h. afternoon/evening/night. allowedDays: 2026-07-25, 2026-07-26, 2026-07-27. book ahead.]
- [...add as many as you want...]

## What to change (step-by-step — do all of these)

### 1. `lib/activities.ts`
- Replace `categories` with my categories (keep the shape: `{ key, label, color, bg }`).
- Replace `voters` with my people (keep the shape: `{ key, label, color }`). The `key` for each person MUST match the `key` used for them in `lib/calendar-data.ts` `people[]`.
- Replace `activities[]` with my activities. Give each a short kebab-case `id`. Only set `date`, `bookAhead`, and `url` when they apply.

### 2. `lib/calendar-data.ts`
- Update `TRIP_START` and `TRIP_END`.
- Replace `people[]` with my travelers. Colors and keys MUST match `voters` in `activities.ts`. Set `arriveDate` / `arriveEffective` and `departDate` / `departEffective` based on when each person is actually usable for activities.
- Replace `flights[]` with my flights. Use stable `id`s. If I said no flights, set it to an empty array `[]`.
- Replace `meetings[]` with my meetings. If I said no meetings, set it to an empty array `[]`.
- Replace `activityConfigs[]`: one entry per activity in `activities.ts`, matching the `id` exactly. Set `defaultDurationHours` and `allowedSlots` for every activity. Add `allowedDays`, `allowedDaysOfWeek`, or `isFullDay` only where I specified constraints.

### 3. `app/page.tsx` (the voting page)
- Change the `<h1>` ("Mexico City") to my destination.
- Change the date-range subtitle ("March 6–21, 2026 · La Condesa") to my dates + neighborhood.
- Replace the four hardcoded timeline "pills" (currently showing "Leslie & Ed: Mar 6–21", "Gabriel: Mar 6–15", etc.) with one pill per person from my list, showing their name + date range, colored to match their voter color. If there's a natural "all together" window (days when everyone overlaps), add a pill for that too — otherwise skip it.
- Change the footer ("Fine Family · CDMX 2026") to match my trip (e.g., my group name + destination + year).
- In the `exportResults` function, change the header string ("MEXICO CITY TRIP — ACTIVITY RANKINGS") to match my destination.

### 4. `app/layout.tsx`
- Update the `metadata` `title` and `description` to match my trip.

### 5. `app/calendar/page.tsx`
- Scan for any trip-specific strings. The "Trip Planner" heading is fine as-is. Only change things that reference Mexico City, the old dates, or the old people.

## What NOT to change

- Anything under `app/api/` — the voting and calendar API routes work as-is.
- The drag-and-drop calendar logic, modals, drop zones, or time-slot math.
- Tailwind classes, colors, or general styling (unless a hex color is tied to a voter — those must update).
- The TypeScript types (`Activity`, `Flight`, `Meeting`, `PersonPresence`, `ActivityConfig`, etc.).
- `package.json`, `tsconfig.json`, `next.config.ts`, or any config files.

## Verify when you're done

Grep the whole codebase for these and confirm none remain:
- `Mexico`, `CDMX`, `Condesa`
- `Leslie`, `Ed`, `Gabriel`, `Charlie`
- `2026-03-` date strings
- `Fine Family`

Also confirm: every `id` in `activities.ts` has a matching entry in `activityConfigs` in `calendar-data.ts`, and every `key` in `voters` matches a `key` in `people`.

Then tell me: what files you changed, and what (if anything) you couldn't figure out from my info above.

---END PROMPT---

## After Claude finishes

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The home page should show your trip. Click "Plan Calendar →" to see the calendar grid with your dates and people.

Note: without a Vercel KV store set up, votes and calendar changes won't persist — that's fine for local testing. See [README.md](./README.md) for deployment instructions.
