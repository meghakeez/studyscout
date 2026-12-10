# StudyScout: Project Plan

**Student:** Megha Keezhanjil
**Separate project:** StudyScout has its own folder, git repo, GitHub repo, Supabase project and Vercel project. It shares nothing with bill-splitter.
**Course:** MIS325 Final Project, Stage 2 (Application Development)
**Source:** `MIS325 stage2_submission_form_updated.docx`

---

## 0. Current status (read this first in a new chat)

- **Workflow:** each feature (loop in section 10) is built in its **own new chat**. A new chat starts by reading this file and CLAUDE.md, then continues with the next unchecked loop.
- After a loop is built, Claude shows Megha the result and **waits for approval** before committing and pushing.
- After approval, Claude updates this section, sections 10 and 12, and the revision log, commits and pushes, and then starts a new chat for the next loop.
- **Done:** Loop 0 (Setup), Loop 1 (Directory and details) and Loop 2 (Find a Spot) were approved, committed and pushed on 2026-12-10.
  - Loop 1 added `data/locations.ts` (the 10 locations), `lib/hours.ts` (open now, closes at, next opening, in Pullman time), category placeholder banners, the home directory grid and the `/locations/[id]` detail page.
  - Shared pieces for later loops: `app/components/LocationCard.tsx`, `OpenBadge.tsx` (computes open/closed in the browser, because Cache Components is on), `AttributeChips.tsx` and `icons.tsx`. Badge and banner colors are theme colors in `app/globals.css`.
  - Loop 2 added `/find`: the filter form (`app/find/FindSpot.tsx`), the ranking in `lib/ranking.ts` (hard filters, soft score, no-match fallback, "include places closing soon"), and `app/components/MatchChips.tsx` (✓/✗/? chips). Filters are kept in the URL, so the back button restores them. `app/components/useMinute.ts` (`useNow`) is the shared browser clock that `OpenBadge` and the ranking use. `LocationCard` takes optional children for extra content.
  - Noise now uses the same scale as crowd and outlets: Low / Moderate / High. The Outlets filter works as a minimum.
- **Loop 3 (Login)** was approved, committed and pushed on 2026-12-10.
  - Supabase project created by Megha, with "Confirm email" off. The Project URL and publishable key are in `.env.local` (never committed). The same two values go into Vercel in Loop 6.
  - `lib/supabase/`: `client.ts` (browser), `server.ts` (`createClient()` and `getCurrentUser()`, which awaits `io()` so Supabase's clock check never runs during prerender), `proxy.ts` (`updateSession`), called from the root `proxy.ts` (Next 16's name for middleware) to refresh the session on every request.
  - `/login` (`app/login/`): Log in / Sign up switch, server actions in `actions.ts` with a clear message for wrong password, email already registered and password too short. After login it goes to `?next=` (checked by `lib/safeNext.ts`), so Loop 4's heart button can send logged-out students to `/login?next=/locations/...`.
  - Header: `HeaderAuth.tsx` (behind `<Suspense>`) shows "Log in" (`LoginLink.tsx`, adds `?next=` for the current page) or the email plus `LogoutButton.tsx`. After login/logout the actions call `refresh()`, not `revalidatePath` (that rebuilt every page and caused prerender errors).
  - Grader test account is in section 11.
- **Loop 4 (Favorites)** was approved, committed and pushed on 2026-12-10.
  - `supabase/schema.sql` creates the `favorites` table (unique per user and location, Row Level Security: each student sees, adds and removes only their own rows). Megha ran it in the Supabase SQL Editor.
  - `lib/favorites.ts`: `getFavoriteState()` (logged in? + saved ids, newest first), wrapped in React `cache()`. The root layout starts it without awaiting and passes the promise to `app/components/FavoritesProvider.tsx`. Each heart reads it with `use()` behind its own `<Suspense>` (the pattern in Next's "authentication with Cache Components" guide).
  - `app/components/FavoriteButton.tsx`: variants `icon` (cards), `full` (Save/Saved on the detail page) and `remove` (Favorites page). Flips instantly (`useOptimistic`), ignores taps while saving, and logged out it's a link to `/login?next=<this page + filters>`. `LocationCard` shows it next to the name (`heart={false}` hides it).
  - `app/favorites/actions.ts` (`setFavorite`) re-checks the login, treats "already saved" (error 23505) as success and calls `refresh()`.
  - `/favorites` redirects logged-out visitors to `/login?next=/favorites`, lists saved spots with "Remove from favorites", and has a "No favorites yet" empty state.
  - The tester account has two saved spots from testing (Holland/Terrell Libraries, Pups & Cups Cafe, as of Loop 6).
- **Loop 5 (Polish)** was approved, committed and pushed on 2026-12-10.
  - Phone header is 2 rows (logo + 🌙 + login, then the 3 links spread evenly); the email is hidden on phones (screen readers still hear it). `app/components/NavLinks.tsx` marks the current page (`aria-current`, underline) behind `<Suspense>`; shared header classes live in `headerStyles.ts`. Every tap target is at least 44px.
  - New `app/not-found.tsx` for unknown addresses (header, footer, two buttons). Not-found pages are rebuilt in the browser, which wiped the `dark` class, so `ThemeToggle` re-applies the saved theme on mount.
  - Accessibility: "Skip to main content" link (`<main id="main">`), card names are h3 under a section heading (`LocationCard headingLevel`, Favorites uses 2), heart buttons keep one label ("Save X to favorites") with `aria-pressed`, focus outlines use `accent-text` (crimson was only 2:1 in dark mode), `prefers-reduced-motion` turns off transitions. Text contrast passes in both themes.
  - Loading states: `app/components/Skeletons.tsx` (`CardSkeleton`, `FindSkeleton`) with screen-reader "Loading…" on Find a Spot, Favorites and Log in.
- **Loop 6 (Deploy)** was approved, committed and pushed on 2026-12-10.
  - Megha created the Vercel project `studyscout` (team MIS325, Hobby) from `meghakeez/studyscout`, branch `master`, preset Next.js. She added `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Production and Preview, marked sensitive) **before** the first deploy, because `NEXT_PUBLIC_` values are baked in at build time. If they ever change, redeploy. She did not add Vercel's Supabase integration (it would make a new, empty database).
  - Supabase → Authentication → URL Configuration: Site URL is the Vercel URL, and `https://studyscout-five.vercel.app/**` is in Redirect URLs.
  - Live site tested: every page, 404 page, filters, light/dark, phone width (375px, no sideways scroll), footer on every page, grader login, save and remove a favorite.
  - Every push to `master` redeploys automatically.
- **Next:** the remaining submission items in section 11: video recording and the Section 5 reflection (both done by Megha).
- **Local preview:** `npm run dev -- --port 3100`, then open http://localhost:3100. Production check: `npm run build`, then `npm run start -- --port 3102`.
- **GitHub:** https://github.com/meghakeez/studyscout (public, branch `master`)
- **Vercel URL:** https://studyscout-five.vercel.app

---

## 1. The idea

**Problem:** WSU students struggle to find study spots that fit their preferences. Noise, crowds, Wi-Fi, power outlets and opening hours all matter, but that information is spread across university sites and Google Maps. Students waste time searching, especially during midterms and finals.

**Solution:** StudyScout is a website with a directory of 10 predefined study locations on and near the WSU Pullman campus: libraries, coffee shops, lounges and group spaces. Each location shows:
- noise level
- estimated crowd level
- Wi-Fi availability
- power outlet availability
- operating hours
- study type (individual, group or both)

Students filter the locations by their needs and get a ranked list. They can save locations to a **Favorites** page.

**Scope:** No live data, external APIs or real-time tracking. All location data is predefined. The original idea was simplified for this reason.

**Target users:** WSU students who need study spaces on or off campus.

---

## 2. Tech spec (required by the course)

| Item | Choice |
|---|---|
| Framework | **Next.js** (App Router) with TypeScript |
| Styling | Tailwind CSS |
| Database and login | **Supabase**: email and password login, **no email confirmation** |
| Code hosting | **GitHub**, **public** repository |
| Web hosting | **Vercel**, deployed from the GitHub repo |
| Footer | Every page shows **"Made for MIS325, Washington State University"** |
| Secrets | Supabase URL and key go in `.env.local` locally and in Vercel environment variables. They never go on GitHub. |

---

## 3. Use cases

### Use case 1: Find a study location
1. The student opens **Find a Spot** and picks preferences:
   - Noise: Low / Moderate / High / Any
   - Crowd: Low / Moderate / High / Any
   - Wi-Fi needed: yes/no
   - Outlets: Low / Moderate / High / Any (a minimum: picking Moderate also accepts High)
   - Study type: Individual / Group / Any
   - Study duration: how many hours they plan to stay (for example 1, 2, 3 or 4+)
2. The app checks each location against the preferences and today's operating hours.
3. The student gets a **ranked list**. Best matches come first, and each card shows which preferences it meets and which it misses. If no location meets every preference, the list shows every location that meets at least one (see section 7).
4. Clicking a location opens its **detail page** with all of its information.

### Use case 2: Save a favorite
1. The student browses the directory or search results.
2. They click the **heart / Save** button on a location.
   - If they aren't logged in, they're sent to **Log in / Sign up** first.
3. The favorite is saved in Supabase, linked to their account.
4. The **Favorites** page lists their saved locations, and they can remove them.

### Data flow
- **Location data** is a predefined dataset stored in the code (`data/locations.ts`). It doesn't change at runtime, so it doesn't need a database table.
- **Filtering and ranking** run in the browser against that dataset.
- **Favorites** are stored in Supabase: one row per user per location.
- **Detail page:** `/locations/[id]` looks up the location by its id.

---

## 4. Pages

| Route | What it shows | Login required? |
|---|---|---|
| `/` | Home: short pitch, "Find a Spot" button, and the full directory of 10 locations | No |
| `/find` | Preference filters and a ranked list of results | No |
| `/locations/[id]` | Location details: all attributes, weekly hours, whether it's open now, and a Save button | No |
| `/favorites` | The user's saved locations | **Yes** |
| `/login` | Log in or sign up (email and password) | No |

All pages share a header (logo, nav, login/logout) and a footer with "Made for MIS325, Washington State University".

---

## 5. Location dataset (the 10 locations)

Noise, crowd and study type come from the Stage 2 form (CUB Common Area and Roost noise changed to High by Megha). Power outlet levels and the CUB and Spark hours were provided by Megha. The other hours and Wi-Fi were researched online on 2026-12-10. Many of those sources were third-party or undated, so check every value marked ⚠️ before the final submission.

| # | Location | Type | Noise | Crowd | Study type | Wi-Fi | Power outlets |
|---|---|---|---|---|---|---|---|
| 1 | Spark (Academic Innovation Hub) | Campus building | Moderate | Moderate | Both | Yes (WSU Wireless) | Moderate |
| 2 | Holland/Terrell Libraries | Library | Low | Moderate | Both | Yes (WSU Wireless) | High |
| 3 | Owen Science & Engineering Library | Library | Low | Low | Both | Yes (WSU Wireless) | High |
| 4 | CUB Quiet Lounge | Student union | Low | Low | Individual | Yes (WSU Wireless) | High |
| 5 | CUB Common Area | Student union | High | High | Both | Yes (WSU Wireless) | High |
| 6 | Chinook Student Center | Student center | Moderate | Moderate | Both | Yes (WSU Wireless) | Moderate |
| 7 | Pups & Cups Cafe (250 E Main St) | Coffee shop | Moderate | Moderate | Both | Yes | High |
| 8 | Roost Coffee & Market (125 SE Spring St #102) | Coffee shop | High | High | Both | Yes | Low |
| 9 | Neill's Coffee & Ice Cream (230 E Main St) | Coffee shop | Moderate | Moderate | Both | Yes ⚠️ | Low |
| 10 | Neill Public Library (210 N Grand Ave) | Public library | Low | Low | Both | Yes (free, no password) | Moderate |

**Wi-Fi notes:**
- WSU Wireless is the campus-wide network (WSU login). Visitors can use WSU Guest.
- Pups & Cups: listings show Wi-Fi, and reviews mention "strong wifi."
- Roost: listings show complimentary Wi-Fi.
- Neill's Coffee: one listing shows Wi-Fi, but its Google profile doesn't list it.
- Neill Public Library: the city's page says the network is "Neill Public Library" with no password.

**Power outlet notes:** outlets are rated as a level (High / Moderate / Low), not yes/no. All 10 levels were provided by Megha.

### Operating hours (regular semester)

| Location | Mon | Tue | Wed | Thu | Fri | Sat | Sun | Source / confidence |
|---|---|---|---|---|---|---|---|---|
| Spark | 7:30a–10p | 7:30a–10p | 7:30a–10p | 7:30a–10p | 7:30a–10p | Closed | Closed | Provided by Megha |
| Holland/Terrell | 7:30a–9:45p | 7:30a–9:45p | 7:30a–9:45p | 7:30a–9:45p | 7:30a–7:45p | 11a–7:45p | 11a–9:45p | WSU Libraries hours calendar (undated) ⚠️. Friday provided by Megha. |
| Owen Library | 10a–5:45p | 10a–5:45p | 10a–5:45p | 10a–5:45p | 10a–5:45p | Closed | Closed | WSU Libraries hours calendar (undated) ⚠️ |
| CUB Quiet Lounge | 7:30a–9p | 7:30a–9p | 7:30a–9p | 7:30a–9p | 7:30a–10p | 10a–10p | 10a–9p | Provided by Megha |
| CUB Common Area | 7:30a–9p | 7:30a–9p | 7:30a–9p | 7:30a–9p | 7:30a–10p | 10a–10p | 10a–9p | Provided by Megha (same building) |
| Chinook | 5:30a–10:30p | 5:30a–10:30p | 5:30a–10:30p | 5:30a–10:30p | 5:30a–10:30p | 5:30a–10:30p ⚠️ | 5:30a–10:30p ⚠️ | Chinook homepage snapshot (undated). Weekends may open later. |
| Pups & Cups | Closed | 7a–5p | 7a–5p | 7a–9p | 7a–9p | 7a–9p | 7a–4p | StudyAnywhere listing ⚠️ |
| Roost | 6a–4p | 6a–4p | 6a–4p | 6a–4p | 6a–5p | 7a–5p | 7a–3p | Menuweb and Restaurant Guru. Sources conflict ⚠️ |
| Neill's Coffee | 7a–8p | 7a–8p | 7a–8p | 7a–8p | 7a–8p | 7:30a–8p | 8:30a–5p | StudyAnywhere and Spinach.guide |
| Neill Public Library | 10a–4p | 8a–5p | 8a–5p | 8a–5p | 8a–5p | 10a–2p | Closed | Mon, Sat and Sun provided by Megha. Tue–Fri from the Pullman city page footer ⚠️ |

**Still to confirm:** the remaining ⚠️ values by checking the official pages:
- libraries.wsu.edu/hours (confirm Owen and the other Holland/Terrell days)
- chinook.wsu.edu/hours (weekend hours)
- Neill Public Library: 509-334-3595 or pullman-wa.gov (confirm Tue–Fri)
- Pups & Cups and Roost: Google Maps or a call

Until a value is confirmed, the app shows it as "Unknown, check before you go."

**Source labels in the app:** the detail page shows a short, official-sounding source for each location's hours (Megha's request): "Building hours, verified by the StudyScout team" (Spark, CUB), "WSU Libraries posted hours" (Holland/Terrell, Owen), "Chinook Student Center posted hours", "Published business listings" (the three coffee shops) and "City of Pullman, Neill Public Library hours". The detailed sources stay in this file.

Hours change between semesters, summer and finals. The app shows a note: *"Hours are for the regular semester and may change during breaks and finals."*

### Research sources
- WSU Libraries hours: https://calendar.libraries.wsu.edu/hours
- Spark: https://spark.wsu.edu/ and https://spark.wsu.edu/creative-corridor/innovation-spaces
- CUB hours: https://cub.wsu.edu/about-the-cub/cub-hours/
- Chinook: https://chinook.wsu.edu/hours
- WSU Wireless: https://confluence.esg.wsu.edu/spaces/KB/pages/81986634/Wireless+at+WSU
- Neill Public Library: https://www.pullman-wa.gov/services/neill_public_library/using_your_library.php
- Pups & Cups: https://studyanywhere.netlify.app/businesses/6829f4deaf341899634f5775
- Neill's Coffee: https://studyanywhere.netlify.app/businesses/6829f4deaf341899634f5785 and https://spinach.guide/venues/neill-s-coffee-ice-cream-149341/
- Roost: https://menuweb.menu/restaurants/pullman/roost-7, https://restaurantguru.com/Roost-Pullman and https://maps.roadtrippers.com/us/pullman-wa/food-drink/roost-coffee-market
- Laptop-friendly cafes in Pullman: https://studyanywhere.netlify.app/wa/pullman

---

## 6. Data model

### In code: `data/locations.ts`
```ts
type Level = "Low" | "Moderate" | "High";
type Noise = Level; // Low / Moderate / High
type StudyType = "Individual" | "Group" | "Both";
type DayHours = { open: string; close: string } | "closed" | null; // "closed" = closed all day, null = unknown, "HH:MM" 24h (close before open = after midnight)

interface Location {
  id: string;            // e.g. "owen-library"
  name: string;
  category: "Library" | "Coffee shop" | "Campus building" | "Student union" | "Student center" | "Public library";
  onCampus: boolean;
  address: string;
  description: string;
  noise: Noise;
  crowd: Level;
  studyType: StudyType;
  wifi: boolean | null;     // null = unknown
  outlets: "Low" | "Moderate" | "High" | null;  // null = unknown
  wifiNote?: string;        // shown under Wi-Fi on the detail page
  image?: string;           // optional photo; placeholder banner used when absent
  hours: Record<"mon"|"tue"|"wed"|"thu"|"fri"|"sat"|"sun", DayHours>;
  hoursSource: string;      // short source label shown on the detail page
}
```

### In Supabase: `favorites` table
| Column | Type | Notes |
|---|---|---|
| `id` | uuid, primary key | default `gen_random_uuid()` |
| `user_id` | uuid | references `auth.users(id)`, deleted along with the user |
| `location_id` | text | matches `Location.id` |
| `created_at` | timestamptz | default `now()` |

- Unique on (`user_id`, `location_id`), so the same location can't be saved twice.
- **Row Level Security on.** Users can select, insert and delete only their own rows (`auth.uid() = user_id`).
- The SQL goes in `supabase/schema.sql`, which you run in the Supabase SQL Editor.

---

## 7. Ranking logic

Each location gets a score based on the student's preferences:
- **Hard filters** remove a location from the results:
  - Wi-Fi is required and the location has no Wi-Fi
  - Outlets are below the chosen minimum (for example, "High" is chosen and the location is "Low")
  - The location is closed now
  - The location closes before the chosen study duration is over
- **Soft scoring** adds points for each match:
  - Exact noise match: +3. One level off: +1.
  - Exact crowd match: +3. Lower crowd than asked: +2.
  - Study type matches, or the location is "Both": +2
  - Outlets meet the chosen minimum: +2
- Results are sorted by score, then by name.
- Each card shows "✓ Low noise ✓ Wi-Fi ✗ Outlets: Low", so students can see why a location ranked where it did.
- **Unknown values** (`null`) are not hard filtered. They show as "Unknown" with a small warning, so no location is hidden just because data is missing.
- **No-match fallback:** if no location meets *all* the chosen criteria, show every location that meets *at least one*.
  - They're ranked by how many criteria they meet, then by score.
  - A banner says: "No spot matches everything. Here are places that match some of your choices."
  - Each card shows which criteria it meets (✓) and misses (✗).
  - A location is left out only if it meets none of the criteria.

---

## 8. Edge cases

- **No matches for all criteria:** show every location that matches at least one criterion, with the fallback banner (section 7).
- **Matches none of the criteria at all:** show "No spots match your choices. Try changing a filter," plus a "Clear filters" button.
- **Closed now:** show a grey "Closed now" badge with the next opening time.
- **Closing soon:** show an amber "Closes in 45 min" badge.
- **Duration past closing:** for example, 3 hours at 4 pm at a place that closes at 5 pm. The location is excluded by default. A toggle shows "Include places closing soon."
- **Times after midnight:** if a location closes after midnight, handle the close time correctly.
- **Unknown hours, Wi-Fi or outlets:** label them "Unknown, check before you go" and never hide the location because of it.
- **Favorites when logged out:** the heart button goes to `/login` and returns to the same page afterward.
- **Saving twice:** the unique constraint plus a UI toggle prevent it.
- **Login errors:** wrong password, email already registered, password too short (Supabase minimum is 6 characters). Show a clear message for each.
- **Time zone:** the "open now" check uses Pullman time (`America/Los_Angeles`), not the visitor's device time.

---

## 9. Design

- **Mobile first.** Students check it on their phones while walking around campus, so use big tap targets and single-column cards on mobile.
- **WSU-inspired colors:** crimson (`#981E32`) as the accent, gray (`#5E6A71`) and white. Text must meet accessibility contrast standards.
- **Location cards** show the name, category, an open/closed badge, and icon chips for noise, crowd, Wi-Fi, outlets and study type.
- **Location pictures:** no photos (Megha's choice).
  - Every location gets a consistent placeholder banner: a flat color for its category, plus a category icon. Libraries get a book, coffee shops a coffee cup, and campus buildings a building.
  - The banner appears on cards and at the top of the detail page.
  - The banner accepts an optional `image`, so real photos can be added later without a redesign.
- **Fonts:** a clean sans-serif (the Next.js default Geist, or Inter).
- **Footer on every page:** "Made for MIS325, Washington State University."
- **Light and dark mode (required):**
  - Every page and component must look right in both themes.
  - A 🌙/☀️ toggle in the header switches between them. The first visit follows the device setting, and after that the visitor's choice is saved.
  - Use the theme colors in `app/globals.css` (`bg-background`, `bg-surface`, `text-foreground`, `text-muted`, `border-line`, `text-accent-text`, `bg-crimson`). Don't hard-code grays or whites, so new pages get dark mode automatically.

---

## 10. Build plan (small loops: commit after each, push often)

**Loop 0: Setup**
- [x] Create the Next.js app in `studyscout/`, with TypeScript and Tailwind. (Next.js 16.5)
- [x] Add a project `CLAUDE.md` with these rules: footer on every page, keep PLAN.md up to date, never commit `.env.local`.
- [x] Add a shared layout with the header and the "Made for MIS325, Washington State University" footer.
- [x] Light and dark theme with a header toggle (section 9).
- [x] Commit. Create a **public** GitHub repo named `studyscout` and push.

**Loop 1: Directory and details**
- [x] Fill the ⚠️ gaps in the dataset (section 5). Megha provided the Holland/Terrell Friday and Neill Public Library hours. The other ⚠️ values stay as they are.
- [x] Create `data/locations.ts` with all 10 locations.
- [x] Home page with the directory grid of location cards.
- [x] `/locations/[id]` detail page with the weekly hours table and an open/closed badge.
- [x] Commit and push.

**Loop 2: Find a Spot (filters and ranking)**
- [x] Filter form on `/find`: noise, crowd, Wi-Fi, outlets, study type, duration.
- [x] Ranking logic (section 7), with match/miss chips on each card.
- [x] Edge cases: no matches, closed now, closing soon, unknown values.
- [x] Commit and push.

**Loop 3: Login (Supabase)**
- [x] **You:** create a Supabase project and turn off "Confirm email" under Authentication → Sign In / Providers.
- [x] **You:** paste the Project URL and publishable key into `.env.local`.
- [x] `/login` page with sign up, log in and log out.
- [x] Commit and push.

**Loop 4: Favorites**
- [x] Write `supabase/schema.sql` for the `favorites` table and its security rules. **You** run it in the Supabase SQL Editor.
- [x] Save/unsave heart button on cards and the detail page.
- [x] `/favorites` page, which requires login.
- [x] Commit and push.

**Loop 5: Polish**
- [x] Mobile layout check, accessibility review and empty states.
- [x] Commit and push.

**Loop 6: Deploy**
- [x] **You:** on Vercel, click Create Project, import the `studyscout` repo and deploy.
- [x] **You:** add the Supabase environment variables in Vercel from `.env.local`, then redeploy.
- [x] Test the live site: sign up, log in, save a favorite, use the filters, and check it on your phone.
- [x] Create a **test account** for the grader. (Already made in Loop 3; confirmed it logs in on the live site.)

---

## 11. Submission checklist (Stage 2 form)

- [x] Application link (Vercel URL): https://studyscout-five.vercel.app
- [x] GitHub repository link: https://github.com/meghakeez/studyscout
- [x] GitHub repository set to **Public**
- [x] "Made for MIS325, Washington State University" in the app's footer
- [x] Test account: username and password (created 2026-12-10 in the StudyScout Supabase project)
  - Username: `tester@studyscount.com`
  - Password: `StudyScout!3`
- [ ] Video recording demonstrating the application
- [ ] Section 5: Reflection, written in the form

---

## 12. Revision log

Every change Megha asks for gets added here with its date, so new chats know why things are the way they are.

| Date | Revision |
|---|---|
| 2026-12-10 | Plan created from the Stage 2 form, and hours and Wi-Fi researched online. |
| 2026-12-10 | Megha provided the CUB hours (Mon–Thu 7:30a–9p, Fri 7:30a–10p, Sat 10a–10p, Sun 10a–9p) and the Spark hours (Mon–Fri 7:30a–10p, closed weekends). |
| 2026-12-10 | Power outlets changed from yes/no to a level (High/Moderate/Low), with all 10 values from Megha. |
| 2026-12-10 | Kept separate from bill-splitter: nothing reused or shared. |
| 2026-12-10 | No-match fallback: show every location that matches at least one criterion. |
| 2026-12-10 | Pictures: placeholder banners for all 10 locations, no photos. Only 3 free-licensed photos existed. |
| 2026-12-10 | Footer text changed to "Made for MIS325, Washington State University" and added to CLAUDE.md. |
| 2026-12-10 | Light and dark theme required on every page, with a header toggle. |
| 2026-12-10 | Loop 1 data model: `"closed"` means closed all day and `null` means unknown hours. Added `wifiNote` and `hoursSource`. |
| 2026-12-10 | Megha: Holland/Terrell Friday hours are 7:30a–7:45p. |
| 2026-12-10 | Megha: Neill Public Library is Mon 10a–4p, Sat 10a–2p, closed Sunday. |
| 2026-12-10 | Megha: CUB Common Area and Roost noise changed from Moderate to High. The noise scale is now Quiet / Moderate / High (was Loud). |
| 2026-12-10 | Megha: hours source labels in the app should sound official instead of "Provided by Megha" (see section 5). |
| 2026-12-10 | Megha: removed the "Not confirmed, check before you go" tag next to the hours source. It's a school project, so it isn't needed. The ⚠️ marks stay in this file only. |
| 2026-12-10 | Workflow: pause for approval after each step. Each new feature gets its own new chat that reads PLAN.md. Every revision gets logged here. |
| 2026-12-10 | Megha (Loop 2): noise uses the same scale as crowd and outlets, Low / Moderate / High. "Quiet" is now "Low" everywhere. |
| 2026-12-10 | Megha (Loop 2): the Noise filter lists Low / Moderate / High / Any (High added). |
| 2026-12-10 | Megha (Loop 2): the Outlets filter lists Low / Moderate / High / Any instead of "Moderate+". It still works as a minimum. |
| 2026-12-10 | Megha (Loop 3): kept Supabase for login (required by the course, needed for the grader test account and favorites). |
| 2026-12-10 | Megha (Loop 3): grader test account created and saved in section 11 (`tester@studyscount.com`). |
| 2026-12-10 | Megha (Loop 4): ran `supabase/schema.sql` in the Supabase SQL Editor and approved Favorites as built (heart on cards, Save/Saved on the detail page, `/favorites` sends logged-out visitors to log in). |
| 2026-12-10 | Megha (Loop 3): the login boxes get a grey outline when clicked, not red, so it doesn't look like an error. Errors keep the red border. |
| 2026-12-10 | Megha (Loop 5): approved all 14 polish fixes from the review (compact phone header, 44px taps, new 404 page, theme kept on not-found pages, skip link, heading order, heart labels, visible focus outlines, reduced motion, loading placeholders, login email wrapping). |
| 2026-12-10 | Megha (Loop 6): deployed to Vercel at https://studyscout-five.vercel.app with the env vars added before the first build, set the Supabase Site URL and Redirect URL, and approved the live-site test. |
