# All Vehicles — live build vs. mockup: fix list (было / стало / надо)

Source list for the report to the developers. One item per difference: what the live build
(Ivaylo's new backend, `ivaylo.newbackendcert.aandemo.com/inventory/{dealer}`) does, what the
mockup (`pages/dealer/all-vehicles-gen11.html`, round2-v3) does, and what has to change.
Figures on the mockup are its own demo data (Chicago Motor Cars); they are never meant to
match the live dealer's figures. Started 2026-12-15.

---

## 1. A count is shown in one place only, never repeated on the lane buttons  · Alex, 2026-12-15

> **Superseded by item 20 (Dec 15):** the lane tabs carry their counts, as live.

- **Было (live, #277):** the Lot card states the same number three times — hero `13,812`,
  `of 13,812 on file`, and the button `All 13,812`; every lane button carries its count
  (`Available 334 · Sold 13,457 · Pending 0 · Staging 21`).
- **Стало (mockup):** the hero carries the chosen lane's count; the lane buttons carry names only
  (`All · Available · Sold · Pending · Staging`). Decision of Oct 13, DESIGN.md §19.
- **Надо:** remove the counts from the lane buttons. The number lives in the hero only. The line
  under the hero says something the number does not (`of 13,812 on file` on a lane; on All:
  `every status, all rooftops` — never the same figure again).

## 2. The board never changes size — not between lanes, not at zero

> **Partly superseded:** figures print in full (items 7, 20) — Value `$1,492,718,300`, counts `6,551`; the board height of record is 258px (item 20). Every box at zero still stands.

- **Было (live):** Sold and All wrap `$303,253,844` in Value, the list moves 12px; on an empty lane
  (#873 Pending 0, Staging 0) Age mix and Value are not rendered, Needs attention shrinks to a
  stub, the list jumps 260px; "No vehicles found" with the table columns spread apart.
- **Стало (mockup):** every card keeps its place and height on every lane (measured: 257.77px /
  Insights 340.78px / list at 990.8px on all five lanes, populated and empty). Zeros sit in their
  slots, money is short (`$1.49B`, full sum in the title), counts ≥ 1,000 are short (`6.5K`).
  `#empty` in the address shows any lane at zero.
- **Надо:** render all three cards on every lane; zeros instead of missing cards; short money and
  counts; the empty list states what appears there ("No vehicles pending — Vehicles marked Sale
  pending appear here").

## 3. Staging = drafts

> **Updated by item 20 (Dec 15):** Alex asked for Staging to be simulated like Pending — 11 of 16 demo drafts carry year / make / model, so Top makes and By decade show. Price and photos stay empty, as live.

- **Было (live, #277 21 · #850 11 · #300 1 — every one a stock number only):** `0` in Year and
  Mileage, empty Make/Model/Trim/Color, chip `STAGING` in capitals, Average price row hidden in
  Value (the card changes height). Board: No price 21/21, No photos 21/21, Value $0. Insights: Top
  makes an empty box, Lot aging, Price mix "no price 21".
- **Стало (mockup, own demo count 16):** the same data as live, nothing added. Rows: stock + "No VIN
  yet", every empty field `—`, "Details not set" in Model, flags No price · No photos, created date +
  age, actions Complete listing · Add photos · Delete draft; chip `Staging` like every status. Board:
  No price 16/16, No photos 16/16, Value `$0` / `—`, Age mix 4/3/4/5. Insights from the same 16 rows, in
  the live build's columns: Make (empty — a draft has none; "—" as the line, "All N makes" hidden),
  Lot aging 4/3/4/5, Price "No price 16"; By decade left out as live does. Screen:
  `staging-insights-mockup.png`.
- **Insights columns follow live on every lane:** Make · Year (by decade) · Lot aging · Price. Our
  Mileage column was not in the live build and is removed; Lot aging (missing in ours) is added — a bar
  filters the list like an Age mix row. Screen: `available-insights-mockup.png`.
- **Надо:** `—` never `0` for a missing value; title-case chip; keep the Average price row; an empty
  Insights column keeps its place (never a bare box).

### 3a. Staging + filters (Alex, 2026-12-15)

- **Было (live, #277 `?sold=STAGING&yrFrom=2000&yrTo=2009&makes[0]=BMW&sprice=25000&eprice=49999`):**
  the board says Staging 21, the list says only "No vehicles found". A draft has no make, year or
  price, so a filter on vehicle details can never find one, and nothing on the screen says so.
- **Стало (mockup, `#lane=Staging&f=make:BMW,year:2000s,price:25-50`):** the lane's own empty state, at
  the same 296px height: "No drafts match Make BMW · Year 2000–2009 · Price $25K–50K", one line on why,
  one button **Show all 16 drafts** (clears the filters). Other lanes get the same form: "No vehicles
  match …", **Clear all filters**. Screens: `staging-filtered-mockup.png`, `sold-filtered-mockup.png`.
- **Надо:** a filtered-to-nothing list names the filters, says why when the lane explains it
  (Staging), and offers one way back; it is never a bare "No vehicles found".

## 4. Pending — shown populated in the mockup

- **Было (live):** Pending is 0 at all 270 dealers checked; a pending sale lives as a flag on
  Available (#1025: 94, #178: 38).
- **Было (live, #277 Pending 0, Insights open):** the board collapses — Age mix and Value vanish, Needs
  attention shrinks to a narrow column — and Insights shows "0 units" over one empty "TOP MAKES" box.
- **Стало (mockup):** 6 sample cars with status Pending (violet chip) — existing fields, simulated values,
  nothing added; Sale pending 100%, Value $1.9M / avg $321K, Age mix 5/1/0/0. Insights in the live columns
  from the 6 rows: Make (6 makes) · Year by decade · Lot aging 5/1/0/0 · Price. At zero (`#empty`): the
  board keeps every box with 0, and Insights keeps the live structure for an empty lane — Make empty
  ("—"), Lot aging and Price with 0 bars — at the same height (342 vs 344px), never one bare box.
  Screens: `pending-insights-mockup.png`, `pending-zero-insights-mockup.png`.
- **Надо:** decide with Ivaylo whether the lane is fed by the status or by the Sale pending flag;
  either way the lane follows item 2 at zero.

## 5. Every control has a designed hover, with a small animation  · Alex, 2026-12-15

- **Было (live, #277 Sold, checked 2026-12-15 by hovering each element and reading its stylesheet):**
  hovers are generic colour swaps, no motion anywhere on the board (the live CSS has no keyframes
  for meters or bars).
  - Needs attention tile: the tile's fill lightens a little; the meter does nothing — no drive-in,
    no glow. (Also on Sold: `9,444` runs into "No price" and `12,563` into "Aging" — the figure
    slot is too narrow for a full count.)
  - Age mix row: no hover at all.
  - Lane button: a wash behind the name — the one hover that matches.
  - Insights bar: only the make's name turns blue; the bar and the row do not change.
  - Table row: a row-hover fill — matches.
  Screens: `review-shots/ivaylo-fixlist/hover-*-live.png` beside `hover-*-mockup.png`.
- **Стало (mockup):** every clickable element on the page has its own hover state, and the change
  is animated, never a snap. The specification below is exact; the CSS is in
  `pages/dealer/all-vehicles-gen11.css`.
- **Надо:** build every hover below exactly as specified. They are part of the design, not decoration.

Motion tokens: `--dur 160ms` (colour, fill, shadow), `--dur2 240ms` (glow, chevron),
`--ease cubic-bezier(.2,0,0,1)`. Under `prefers-reduced-motion: reduce` the state still changes; only
the movement is removed.

| Element | At rest | On hover | Motion |
|---|---|---|---|
| **Needs attention tile** (`.attn .ar`) | fill white 5.5%, hairline white 7% | fill white 10%, hairline white 14%; **the meter drives in from 0 to its value and glows in its own tone** (No price amber, Aging red, Sale pending violet…): `box-shadow 0 0 6px 1px <tone>, 0 0 14px 2px <tone 45%>`, `brightness(1.15)` | meter `meter-in` 650ms `cubic-bezier(.2,.7,.2,1)`; glow 240ms. Keyboard focus gets the same |
| Needs attention tile, chosen | — | tone-soft fill, tone hairline, the meter keeps a small glow (`0 0 5px`) | — |
| **Age mix row** (`.agerow`) | fill white 5.5%, hairline white 7% | fill white 10%, hairline white 14%, label to full ink | 160ms |
| **Lane button** (`.lane`) | names only | fill white 8%, text to full ink; chosen lane stays brand blue, no hover change | 160ms |
| **Insights button** | fill white 6%, hairline white 10% | fill white 12%, hairline white 22%; chevron turns 180° when open | chevron 240ms |
| **Insights bar row** (`.ib`, Make · Price · Mileage) — the whole row is the button | bar brand 32% | row gets a wash fill (radius 7px), **the bar deepens to brand 55%**; tooltip "Chevrolet: 1 vehicle — filter the list" | 160ms |
| **Insights year column** (`.iy`) | column brand 32% | wash behind, column brand 55% | 160ms |
| Insights bar, chosen (filter on) | — | bar solid brand, label weight 600, count brand ink | — |
| **"All N makes"** link | — | underline, opens Filters → Make | — |
| **Sold-by-month chart** (`.soldmo`, Sold lane) | bars white 55% | bars light up to a blue gradient, the link text to full ink | 160ms |
| **Table row** (`.row`) | — | well fill; the row's actions appear (Edit · Photos · Sticker · Delete); the Listing chips get a wash backing | 160ms |
| Row action buttons | ink-2 | wash fill + ink; **Delete turns danger red on danger-soft** | 160ms |
| **Stock number** | brand link | underline | — |
| **Gallery card** (`.gcard`) | hairline | hairline darkens + soft elevation `--el-1` | 160ms |

The chosen state is never the hover state: a chosen tile, row or bar keeps its own look when the
pointer is over it, so hover never hides what is selected. Every tooltip uses the singular for 1
("1 vehicle", "1 draft").

## 6. Sold: "Sold in 2026" by month in the Lot card — keep it

- **Было (live):** the Sold lane's hero is the lifetime count (`13,457 Sold, of 13,812 on file`); no
  chart. The Insights panel on Sold does chart makes, decades, aging and price.
- **Стало (mockup):** the hero on Sold is this year's count (`2,327 Sold in 2026`, `13,212 sold all
  time` under it) with twelve monthly bars under it (the current month partial, future months
  empty); the chart opens the Sold Inventory Report. Screen: `review-shots/ivaylo-fixlist/sold-chart-mockup.png`.
- **Why it stays:** Ivaylo asked for it (review note 11: lifetime sold "isn't that useful … a chart
  of sales over time"). The figures come from the old system's own Sold Inventory Report, so the data
  exists: it is one count of sold vehicles per month for the current year (by sold date), twelve
  numbers. No new feature in the backend beyond that query. Checked live (#277, 2026): the report gives
  1,124 sold — 94 · 99 · 118 · 87 · 96 · 86 · 105 · 117 · 106 · 104 · 75 · 37 — bucketed by `when_modified`.
- **Demo data brought to today (Dec 15):** the mockup's months had frozen at Sep 9 (Oct–Dec stood empty);
  now Jan–Nov full, Dec partial to Dec 15 — 194 · 198 · 244 · 177 · 196 · 184 · 220 · 248 · 212 · 205 · 168 ·
  81 = 2,327 (own demo figures, not live's).
- **Надо:** hero on Sold = sold this year; under it the lifetime count; the twelve-month bars as
  specified (hover: bars light to the blue gradient, 160ms; click: Sold Inventory Report). If the sold
  date is not stored per vehicle, say so — then the chart is the one thing to drop, not the hero change.
- **Sold date:** there is none — the live report counts a car in the month its record was last modified
  (`when_modified`), so editing a sold car later moves it to another month. Recommended: a `sold_at`
  field, set once when the status becomes Sold.
- **Open — not decided yet (Alex):** a click on one month's bar filtering the list to that month's sales
  (instead of / as well as opening the report). Easy once `sold_at` exists; with `when_modified` only it
  would be unreliable for the reason above.

## 7. A figure never touches its label, its bar or anything else — reserve the slot  · Alex, 2026-12-15

- **Было (live, #277 Sold):** `9,444` runs over "No price", `2,340` over "Feed excluded", `12,563` over
  "Aging > 1yr": the figure slot was sized for small numbers and a full count does not fit.
  And at zero (#277 Pending, #873) the boxes disappear instead of standing with zeros.
- **Стало (mockup):** the board prints the **full live count** (`2,400`, `12,616`) — no short forms
  (Alex, Dec 15: "shorten the progress bar and the problem is solved"). The figure slot is reserved for
  `999,999` plus air, and **the bar is what got shorter**: the figure always keeps its 96px. At zero every
  box stands exactly as when it is full (measured: board 257.8px on every lane, populated and `#empty`).
  Screens: `review-shots/ivaylo-fixlist/board-full-numbers-{1920,1440,1280,1200}.png`
  (old short-form version: `attn-reserve-mockup.png`, `attn-short-numbers-mockup.png`).
- **Надо (whole backend, every page):** a word or a figure never touches another object. Size every
  slot that holds a changing figure for its longest form plus air; truncate labels with an ellipsis, never
  overlap; keep every box at zero. DESIGN.md §0 carries the rule; `node tools/ds-check/clearance.mjs`
  checks it on every page.
- **Reserve, in numbers (for the developers) — what changed, all in `all-vehicles-gen11.css` /
  `_aan-components.css`:**

  | Where | Before | Now |
  |---|---|---|
  | Needs attention tile grid | `50px 1fr 38px` (live: figure sized to small numbers) | `96px 1fr 38px` — figure 96px (`999,999` = 88px), label + bar the rest, share 38px |
  | Age mix row | share column 30px ("100%" = 37px did not fit; cut to "131" / "36%") | `1fr 64px 38px`, 8px column gap (`999,999` = 57px, `100%` = 37px) |
  | Age mix column (Lot card) | 216px | 256px |
  | Board grid (`.bento`) | `minmax(540px,1.3fr) 184px 1.55fr` | `minmax(564px,1.3fr) 184px 1.55fr` — the 24px come out of Needs attention, the Lot keeps its width |
  | Tile at 1280–1439px | label cut ("Aging over 1 y…") | container query on `.attn__g`: under 582px the share column goes (the bar shows it); under 490px the short labels (`Feed off`, `Hidden`, `Aging`, `Pending`) |
  | Board reflow to two rows | below 1180px | below 1280px (same line as every other tablet rule), so a tile is never under 214px |
  | Formatter | `shortN` (`12.6K`) | `boardN`: full with thousands separators up to 999,999, `1.2M` past a million; exact count in the title |
  | Lot card lanes on a card under 340px | 8px sides — "Staging" ran 14px past the track at 1280–1440 | 6px sides: 254px in the 260px track, one row |

  Measured with every figure at `999,999`, 1920/1440/1366/1280/1279/1200/1024, Filters open and closed:
  nothing closer than 8.8px; the narrowest label column is 88px (1280), the longest short label 67px.
- Found on our own mockup by the same check and fixed: Age mix had been cut to "131" / "36%" ("100%"
  would have run over the count); the Sort facet's chevron lay under "When added ↑" (and "Newest first"
  on All Leads) — the chevron now follows the label on every page.

## 8. Insights: chosen and not chosen  · Alex, 2026-12-15

> **Updated by items 14 and 19:** bars not chosen are `--brand-soft`; “All N makes” is gone.

- **Стало (mockup):** a bar is a filter. Once a column has a chosen bar, the bars not chosen step back:
  label and count ink-4 (the lightest text that still holds AA, 4.8:1), bar brand 18%; the chosen keep
  brand fill, brand-ink count, label 600. "All N makes" is a small sheet button (30px, `btn btn--sm
  btn--sheet`), not a text link. Screen: `review-shots/ivaylo-fixlist/insights-chosen-mockup.png`.
- **Было (live):** a hovered make's name turns blue; nothing marks chosen against not chosen.
- **Надо:** as in the mockup.

## 8a. Filled, and filled correctly — the figures agree everywhere  · Alex, 2026-12-15

Every lane is populated, and every figure on a lane is the same fact wherever it appears. Checked on the
mockup, lane by lane: hero = lane count = Age mix sum = Insights Year / Price / Mileage sums = list rows
(Staging 16, Pending 6; Available 359 and Sold 13,212 are demo spreads of the 16-car sample list);
Needs attention No price = Insights "No price". All = the sum of the four lanes.
- **Надо (developers):** the board, the lane count, Insights and the list read one query per lane — not
  four. A share is taken of the cars that have the value; where none has it (drafts) the line is "—", not "0%".

## 10. Every drop and accordion opens softly — never in one frame  · Alex, 2026-12-15

"otkritije ne topornoje": nothing appears or vanishes in a single frame. The mockup's values (tokens:
`--dur` 160ms, `--dur2` 240ms, `--dur3` 320ms, `--ease` cubic-bezier(.2,0,0,1), `--ease-soft`
cubic-bezier(.22,.61,.36,1), `--ease-io` cubic-bezier(.4,0,.2,1)):

| What | Opens | Closes | Where in the mockup |
|---|---|---|---|
| Popover — Sort, Make, Model, Year, Price, Columns | fade 0→1 + settles 4px down, 160ms `--ease` | instant | `_aan-components.css` `aan-drop-in` (added Dec 15; was one frame) |
| Platform-bar menu (Inventory, Leads…) | same, 160ms | instant | same |
| Modal | backdrop fade 160ms; panel fade + rises 8px, 240ms | instant | `aan-fade-in` / `aan-rise-in` |
| Row → vehicle sheet (the accordion in the list, screenshot 1) | fade + settles 4px, 160ms | reverse | `.exp` / `.exp--open` — height eases too, 240ms `0fr → 1fr` (fixed Dec 15 — the rows below used to step down in one frame) |
| Sheet sections — Listing, Specification, History | height 0→auto via `grid-template-rows: 0fr → 1fr`, 240ms; chevron turns 180° | reverse, 240ms | `.acc__p` / `.acc--open` |
| Insights panel (screenshot 2) | fade + settles 6px, 240ms; button chevron turns 180° | instant | `@keyframes ins-in`, `.insbtn--on` |
| Filters dock | slides 16px in + fade, 320ms `--ease-soft` | slides out, 240ms `--ease-io`, gives its space back only after | `.dock-beside` / `.dock-over` |
| Board meters / hero count | bars grow from 0, 650ms cubic-bezier(.2,.7,.2,1); the hero counts up 700ms | — | `meter-in`, `countTo` |

Also, for the developers (what usually makes it feel "toporno" even with an animation):
- **Animate height with `grid-template-rows: 0fr → 1fr`**, not `max-height: 9999px` (wrong speed) and
  not `display` (no animation at all).
- **One open at a time**: a new popover closes the last; Esc and a click outside close; focus moves into
  the popover and back to its button on close.
- **Livewire:** a `wire:` update must not re-render an open popover or accordion — it would replay the
  opening or snap it shut (the "zoo" jumping on the live page). Keep the element (`wire:ignore.self` on
  the popover, open state in Alpine/JS), update only its contents. In the mockup a click inside an open
  Make or Columns list changes the list and never replays the opening (checked).
- **No animation on page load or restore**: a state read from the address (`#lane=`, `?sold=`) is drawn
  open, not played open.
- **Content waiting for data**: the accordion opens at once to a skeleton of its final height; it does
  not wait closed, and does not open twice.
- **Reduced motion**: every one of these is instant under `prefers-reduced-motion: reduce`.
- **Было (live):** not yet checked drop by drop on Ivaylo's build — to screenshot in the было/стало pass.

## 11. Close (×) is a button you see at once  · Alex, 2026-12-15

- **Было (mockup and live):** a bare × glyph, ink-2/ink-3, that only showed a shape on hover — the way out
  of the vehicle sheet, the Filters dock, Columns, a modal had to be hunted for; Insights had no × at all
  (closed only by its own button up in the Lot card).
- **Стало (mockup):** one control everywhere (`_aan-components.css`, "Close (×)"): 34×34 (36 on touch),
  control radius, fill `--well`, hairline `inset 0 0 0 1px --line-2`, × 16px `--ink-2`; hover fill
  `--wash`, line `--line-3`, × `--ink`, 160ms; press settles 1px; focus ring 2px. Insights got its ×
  at the right of its header — closing returns focus to the Insights button. Screens:
  `close-insights-mockup.png`, `close-sheet-mockup.png`.
- **Надо:** the same component on every sheet, dock, popover header, modal and panel — never a bare glyph.

Also changed in the mockup with item 10: the row's sheet now eases its **height** open (240ms,
`grid-template-rows 0fr → 1fr`) — measured 339 → 488 → 567 → 613 → 638 → 650 → 652px at 30ms steps — so
the rows below glide down instead of stepping in one frame. Its contents are clipped while it opens and
may overflow (a popover inside) once settled.

## 12. The hero figure counts to its new value on every lane switch  · Alex, 2026-12-15

- **Было (live):** switching All / Available / Sold / Pending / Staging swaps the big Lot figure in one
  frame (`13,812` → `334`); under "All" the line repeats the same number ("All · of 13,812 on file").
- **Стало (mockup, works now):** the figure counts from what it shows to the lane's figure — All 13,593 →
  Available 359 → Sold 2,327 (sold this year, item 6) → Pending 6 → Staging 16, and back up.
  On page load it counts up from 0 once. Under "All" the line says what the figure is, not the figure
  again: "every status, all rooftops".
- **Надо — the exact behaviour (`countTo` in `all-vehicles-gen11.js`):**
  - 700ms, ease-out cubic (`1 − (1 − t)³`): fast start, soft landing; every frame printed in full with
    thousands separators (`1,412` … `2,327`), never a short form.
  - From the value on screen to the new one (up or down); a new switch mid-count cancels the old count
    and starts from wherever the figure stands — no jump back.
  - Same figure → no animation. `prefers-reduced-motion: reduce` → the new figure at once.
  - Tabular figures, so the width does not wobble while it counts; the slot is reserved for the longest
    value (item 7).
  - A lane opened from the address (`?sold=STAGING`) shows its own figure — the load-in count must not
    overwrite it (it did in our mockup: Staging read 359 for a moment; fixed Dec 15).
  - In Livewire: run the count on the client (Alpine) from the old value to the new one after the
    update — a server re-render alone would just swap it.

## 13. Insights button — a quiet chip that fills when open  · Alex, 2026-12-15

| | Before | Now |
|---|---|---|
| Closed | outlined grey button, glyph and chevron in one grey | dark chip `rgba(255,255,255,.08)`, 32px high, radius 8, glyph `#8fb3ff`, label `--focal-ink` 600, chevron `--focal-ink-2` 14px |
| Hover | border darkened | chip goes to `rgba(255,255,255,.14)` — 160ms `--ease` |
| Open | same as closed | `--brand` fill, white label, glyph and chevron — the same language as the selected lane; chevron turns 180° over 240ms |

## 14. Insights: the bars not chosen step further back  · Alex, 2026-12-15

Once a bar is chosen, every other bar in that column paints `--brand-soft` (#e9f0fe), the system's lightest brand tint — no ad-hoc mix.
Label and count stay at `--ink-4` (#697181, 4.8:1 on white): that is the lightest text the system has that still passes AA, so text does not go lighter.
Hover still lifts any bar; the chosen bar keeps `--brand` and 600.

## 15. One content band across the board  · Alex, 2026-12-15

Before: Needs-attention tiles floated (`align-content: space-evenly`) and sat ~10px inside the Age mix rows at top and bottom; Value's totals ended 4px below both; the Lot lane track ended 4px above.
Now every card's content starts and ends on one line — first row top 191.2, last row bottom 385.8 at 1280 / 1440 / 1920, on every lane, Filters open or closed. Card height unchanged (257.8).

- `.attn__g { align-content: space-between; padding: 3px 0 0; }`
- `.agerows { padding-bottom: 0; }`
- `.focal__main { padding-bottom: 16px; }` (was 20 — now the same 16 inset as every card)

Rule for the build: in a row of cards, the first and last item of each card share a top line and a bottom line. Pin the content with `space-between` and equal insets; never `space-evenly`, which moves the edges with the item count.

## 16. Nested corners — the inner one is smaller  · Alex, 2026-12-15

Before: card 14 with tiles 12, age rows 7, lane track 8 — the 12 against 14 read as a copy of the outer corner, and the inner radii disagreed with each other.
Now, one rule — an inner corner is smaller than its surface's by the inset between them:

| Level | Radius |
|---|---|
| Card (Lot, Value, Needs attention, Insights panel) | 16 |
| Anything inside a card at the 16px inset (attention tiles, age rows, lane track, Insights button) | 8 |
| A lane inside the track (2px inset) | 6 |

Note for the build: `_aan-family.css` sets card corners through `--r-card` and wins on equal specificity; the override is `.app .bento > :is(.focal, .value, .attn), .app .ins`.

## 17. Insights shows only what the backend returns  · Alex, 2026-12-15

Checked against the live panel and the SQL in Ivaylo's DevBar (`VehicleCounters`, `/inventory/277`, Available):
`COUNT(*)`, `fresh30 / age31_90 / age91_365 / aging365`, `no_price`, `value_sum`, `avg_price`,
`band_10k (<10k) / band_25k (10–25k) / band_50k (25–50k) / band_100k (50–100k) / band_over (>=100k)`, `make, COUNT(*) group by make`, distinct years.

| What | Live | Was in our mockup | Now |
|---|---|---|---|
| Header | `334 units · $51,259,558 asking · avg $246,440` | `Available · 359 vehicles` only | `Available · 359 vehicles · $66,311,600 asking · avg $293,414` — full figures, from value_sum / avg_price |
| Price bands | no price · <$10k · $10–25k · $25–50k · $50–100k · $100k+ | Under $25K · … · $100K–250K · $250K and up — **no backend source** | the live six bands, same keys in the Price filter quick picks |
| Price column note | — | `avg $293K` | moved to the header (one fact, one place) |
| Top makes | top 10 | top 6 | top 10 |
| Row pitch | rows stay at the top at one pitch | short columns stretched to the tallest | every row 32px from the top |

Kept, because the backend can supply them (not invented):
- **Lead lines** (40% / 60% / 11% / 65%) — computed from the same counts the bars use; the price lead now counts the real `band_over`.
- **All N makes** — the make group-by returns every make; N is its length.
- **Value → Total discount / Total invoice** (Bill, Nov 6) — `discount_price` and `invoice_price` are columns of `products`; **backend to do:** add `SUM(discount_price)` and `SUM(invoice_price)` to the `VehicleCounters` query.

## 18. Insights tightened — the list shows above the fold  · Alex, 2026-12-15

Same content, less air. Panel height with ten makes 470 → 385px; at 1440×900 / 1898×900 the list's search bar now shows under the panel.

| | Before | Now |
|---|---|---|
| Panel inset | 20 / 24 / 24 | 16 / 24 / 16 |
| Header → columns | 16 | 12 |
| Lead figure | 24px, 12 below | 20px, 8 below |
| Bar row pitch | 32 | 26 (text stays 14px) |
| Decade chart min height | 176 | 150 (stretches to the column) |

## 19. Insights carries nothing the live panel does not  · Alex, 2026-12-15

Compared item by item with the live panel (`/inventory/277`). Removed from the mockup, because live has none of them:
- the lead lines (“40% are Porsche, Ford or Ferrari”, “60% built in 2010 or later”, “…on the lot over 1 year”, “…ask $100K or more”);
- the **All N makes** button (live shows the top 10 only);
- the column notes (“by decade”, “days on the lot”, “price mix”) — the columns take the live titles: **Top makes · By decade · Lot aging · Price mix**;
- the **Demo** tag in the panel header.

Kept, as live: the header line `N vehicles · $X asking · avg $Y`, the hint “Choose a bar to filter the list”, a count on every bar.
Kept by Alex's decision: the Close (×) button (item 11).
Panel height with ten makes: 385 → 352px — the list header now shows under it at 1440×900.
Note for the build: item 17's sentence about lead lines and All N makes is superseded by this item.

## 20. The board matches live  · Alex, 2026-12-15

Compared with the live board at `/inventory/277`:

| Where | Live | Was in our mockup | Now |
|---|---|---|---|
| Page line | `Chicago Motor Cars · 334 vehicles shown · dealer #277` | `● Updated 5 min ago` | as live; the count is the list result — lane plus filters and search (live #277 + Porsche: `38 vehicles shown`; corrected Dec 16) |
| Lot header | `Lot` | `Lot  6 rooftops` | `Lot` |
| Lane tabs | count in every tab: `All 13,812 · Available 334 · Sold 13,457 · Pending 0 · Staging 21` | names only | counts shown where Lot has room (content ≥ 420px — 1920, and the stacked layout below 1280); below that the count is in the tab's title. Name and count sit 4px apart inside a tab; tabs 8px padding each side, so text-to-text between tabs is 18px (it was 10 inside / 8 between, and “359 Sold” read as one pair) |
| Age mix header | `Age mix  Available` (the lane) | `Age mix  Aging report` (a link with no report behind it) | the lane name |
| Age mix first row | `New ≤ 30d` | `≤ 30 days` | `New ≤ 30d` (Insights keeps `≤ 30 days`, as live) |
| Value | `$51,259,558` / `$246,440` — full figures, nothing else | `$66.3M` / `$293K` + Total discount / Total invoice | full figures; totals removed. Value column 184 → 224px so the All lane's `$1,492,718,300` fits |
| Needs attention | `Aging > 1yr` | `Aging over 1 year` | `Aging > 1yr` |

Board height: Value no longer holds it, so the row is fixed at **258px** (≥ 1280) — same on all five lanes, rows and tiles on the shared band 191 → 386.

Simulated, at Alex's call ("imitate"), so the lanes are never shown blank:
- **Pending** keeps six demo cars (live: 0).
- **Staging** drafts carry demo year / make / model on 11 of 16 — the fields a draft is started with; five old drafts stay a bare stock number; every draft keeps No price and No photos (live: 21/21). Staging's Top makes and By decade now show.

Open for Bill: **Total discount / Total invoice** (his Nov 6 ask) are not on the live Value card; the data exists (`discount_price`, `invoice_price` in `products`). If they come back, the backend adds `SUM(discount_price)`, `SUM(invoice_price)` to `VehicleCounters`.

## 9. Still to write up (screenshots pending)

Value without discount/invoice lines · lanes directly under the hero · "Aging > 1yr" · Mileage and
Price right-aligned (rule: left, commit 8a5c0c3) · Mileage without separators · empty Listing ·
age as a pill in Added · no VIN under stock · no column swap icons / no Actions · Sort "—" ·
50 rows vs 100 · Table/Gallery labels · header "dealer · N vehicles shown · dealer #" ·
Insights button placement and panel.

---

## 21. Phones: the boxes stack (Dec 16)

Alex: "na mobiljnom vospolzovalsja bi stacking — razbil bi boxes i polozhil on top of each other".

Before: at 390 the platform menu ran 240px off the right edge (page 629px wide), the menu covered the title, and the Lot, Value and Needs attention cards clipped their figures.

Now (≤ 760px, CSS block "MOBILE · Dec 16"): every box full width in reading order — top bar (three rows, not pinned) → page line → Lot → Age mix → Value → Needs attention (one tile per row) → Insights (columns stacked) → list (cards by default). No sideways scroll at 390 or 360 on Available, Sold, Staging, Insights or Filters; desktop 1024–1920 unchanged. Brief task T11.

Tapping Insights on a phone takes the reader down to the panel it opens (smooth scroll, instant under reduced motion); desktop does not scroll.

Table view on a phone: the column header pinned 156px down (the desktop bar offset) and floated mid-screen over the rows; it now pins at the top of the screen.
