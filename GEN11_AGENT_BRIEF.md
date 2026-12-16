# Agent brief — All Vehicles (`/inventory/{dealer}`): bring the live build to the Gen 11 mockup

You are working in Ivaylo's Laravel/Livewire backend. Bring the dealer inventory screen in line with the
Gen 11 mockup. Work through the tasks in order; each has acceptance checks — a task is done only when every
check passes. Do not add fields, records or features that are not listed here.

## Sources of truth

- Mockup (open it, inspect it): https://sigovs.github.io/aan-gen11-v3-preview/fix-2026-12-15/pages/dealer/all-vehicles-gen11.html
  - states by hash: `#lane=All|Available|Sold|Pending|Staging`, `#insights`, `#empty` (every lane at zero),
    `#f=make:Porsche` (filtered — the demo list holds sample rows only, so pick a make that has one), combine with `&`.
- Mockup CSS (exact values): `…/fix-2026-12-15/pages/dealer/all-vehicles-gen11.css`, `…/fix-2026-12-15/pages/_aan-components.css`,
  tokens in `…/fix-2026-12-15/pages/_aan-family.css` (same base URL as above). Later rules in a file override earlier ones —
  read the blocks dated "Dec 15".
- Mockup JS (behaviour): `…/fix-2026-12-15/pages/dealer/all-vehicles-gen11.js` — `countTo`, `boardN`, `renderBoard`, `renderIns`, `noMatch`.
- Full reasoning per item: `…/fix-2026-12-15/GEN11_IVAYLO_FIXLIST.md` (items 1–20; later items supersede earlier ones where marked).
- Visual report (was / now): the artifact this brief came with.

## Where in the backend (from the DevBar on the live page — verify before editing)

- Screen: `app/Livewire/Inventory/ViewVehicles.php`, template `resources/views/livewire/inventory/view-vehicles.blade.php`
- Counters (board + Insights): `app/Domain/Inventory/Queries/VehicleCounters.php` (the `COUNT(*) … fresh30 … band_over` query)
- List: `app/Domain/Inventory/Queries/VehicleListQuery.php`; board helpers likely in `app/Domain/Inventory/Support/InventoryPulse.php`

## Scope

Desktop 1024–1920 is the spec; every acceptance check below is measured there. Phones (≤ 760px) get one stacking layer — see T11. Between 761 and 1023 the desktop layout reflows on its own; nothing is designed for it yet.

## Rules that apply to every task

- R1. A figure or word never touches another object. Size every slot that holds a changing figure for its longest form plus air.
- R2. Missing value prints `—`, never `0`.
- R3. Every card stays on screen at zero; the board never changes height between lanes.
- R4. Respect `prefers-reduced-motion: reduce`: state changes stay, movement goes.
- R5. Functional text ≥ 14px; contrast AA.
- R6. Livewire: an update must not re-render an open popover/accordion (use `wire:ignore.self`, open state in Alpine); animations run client-side after the update.
- R7. Every figure that can change (board, Age mix, Needs attention, lane tabs, Insights bars, filter counts, Value) is set `font-variant-numeric: tabular-nums` and sits right-aligned (or centred, Insights bars) in a slot sized by R1 — so a count-up or a lane switch never moves the text beside it. The mockup CSS sets this on every such selector; copy it, don't skip it.

---

## T1. Board labels and figures as specified

Change:
- Page line after the title: `{Dealer name} · {N} vehicles shown · dealer #{id}` — N is the list's result count: the lane with its filters and search applied (live #277 Available + Make Porsche reads `38 vehicles shown`; already live, keep). It matches the `· N vehicles` beside the list title.
- Lot header: `Lot` only.
- Age mix header right side: the lane name (`Available`, `Sold`, …). Rows: `New ≤ 30d · 31–90 days · 91–365 days · over 1 year`.
- Value: `Asking value` and `Average price` in full with separators (`$1,492,718,300`, `$121,775`). Nothing else in the card.
- Needs attention labels: `No price · No photos · Feed excluded · Hidden on site · Aging > 1yr · Sale pending`.

Accept:
- [ ] Value never wraps on any lane at 1280–1920 (All lane `$1,492,718,300`-length must fit: Value column 224px).
- [ ] No figure overlaps its label on Sold at #277 (live today: `9,444` over "No price", `12,563` over "Aging > 1yr").

## T2. Reserve the figure slots (R1)

Change (CSS, see mockup "Full live counts on the board"):
- `.bento { grid-template-columns: minmax(564px,1.3fr) 224px minmax(0,1.55fr); gap: 16px }`, reflow to two rows below 1280px.
- Attention tile grid `96px minmax(0,1fr) 38px` (figure 96px; `999,999` = 88px). Container query on the tile grid: under 582px drop the share column; under 490px use short labels (`Feed off`, `Hidden`, `Aging`, `Pending`).
- Age mix row `minmax(0,1fr) 64px 38px`, column gap 8px; Age mix column 256px.
- Counts print full up to 999,999 (`12,616`), then `1.2M`; exact value in `title`.

Accept:
- [ ] With every count forced to `999,999`, at 1920/1440/1366/1280/1200/1024, Filters open and closed: no text within 8px of another object.

## T3. One board height, one content band, nested radii (R3)

Change:
- Board row fixed at 258px (≥ 1280px). All three cards render on every lane, zeros in place.
- Inside each card the first and last rows share one top line and one bottom line across cards: `align-content: space-between` with equal insets (never `space-evenly`). Lot inset 16px bottom like the others.
- Radii: cards 16 · anything inside a card (tiles, age rows, lane track, Insights button) 8 · lane inside the track 6.

Accept:
- [ ] Card heights equal (258) on All, Available, Sold, Pending, Staging, and with zero results.
- [ ] First tile/row top and last tile/row bottom align across Lot lanes, Age mix, Value, Needs attention (±1px).

## T4. Lane tabs with counts

Change: tabs show `Name count` (`Available 359`) — count 12.5px 600, 78% opacity (100% on the chosen tab), 4px from the name; tab padding `0 8px` (18px text-to-text between tabs). Show counts only when the Lot content box is ≥ 420px wide; below that, names only and the count in `title`. The 12.5px count is the one named exception to R5: it repeats the hero figure and the list header, and at 14px the five tabs no longer fit the Lot card at 1280.

Accept:
- [ ] At 1920 the track fits on one row with counts; at 1440 names only, no overflow.

## T5. Insights: backend fields only, live columns

Change:
- Header: `Insights  {Lane} · {N} vehicles · ${value_sum} asking · avg ${avg_price}` (full figures), hint `Choose a bar to filter the list`, Close (×) button (T9).
- Columns: **Top makes** (top 10) · **By decade** (hide the column when no vehicle has a year) · **Lot aging** (`≤ 30 days · 31–90 days · 91–365 days · Over 1 year`) · **Price mix** (`No price · Under $10K · $10K – 25K · $25K – 50K · $50K – 100K · $100K and up` = `no_price, band_10k, band_25k, band_50k, band_100k, band_over`).
- No lead lines, no column notes, no "All N makes", no Demo tag.
- Rows 26px pitch from the top of each column (`grid-auto-rows: 26px; align-content: start`); panel padding 16/24, radius 16.

Accept:
- [ ] Every number shown comes from `VehicleCounters` / the make group-by; sums per column = lane count.
- [ ] At 1440×900, Available with Insights open: the list header is visible above the fold.

## T6. Insights bars are filters with a chosen state

Change:
- Every bar row is a `<button>` (`aria-pressed`) that filters the list (make / decade / age bucket / price band).
- Rest: bar brand 42% on the sheet, 10px high, radius 3. Hover: row `--wash`, bar brand 64%, 160ms.
- Chosen: bar `--brand`, label `--ink` 600, count `--brand-ink`. Once a column has a chosen bar, the others: bar `--brand-soft` (#e9f0fe), label and count `--ink-4` (#697181) weight 500.
- Insights button in the Lot card: closed = 32px chip, radius 8, white 8% fill, glyph #8fb3ff, label 600; hover white 14%; open = `--brand` fill, white, chevron rotates 180° (240ms).

Accept:
- [ ] Clicking a bar filters the list and the filter chip appears; clicking again clears it.

## T7. Staging and empty states (R2)

Change:
- Draft rows: Year, Mileage and other empty fields print `—` (live prints `0`). Status chip title case `Staging`.
- Filtered to nothing: `No drafts match {filters}` + one line on why + button `Show all {N} drafts` (clears filters). Other lanes: `No vehicles match {filters}` + `Clear all filters`. Never a bare "No vehicles found". Same height as the list it replaces.

Accept:
- [ ] `?sold=STAGING&makes[0]=BMW` shows the named empty state and the button restores the lane.

## T8. Hovers and soft opening (R4, R6)

Change (tokens `--dur` 160ms, `--dur2` 240ms, `--dur3` 320ms, `--ease` cubic-bezier(.2,0,0,1)):
- Attention tile hover: fill white 10%, hairline 14%; meter re-drives from 0 (`@keyframes meter-in { from { width: 0 } }` .65s cubic-bezier(.2,.7,.2,1)) and glows in its tone `0 0 6px 1px tone, 0 0 14px 2px tone 45%`, brightness 1.15. Same on keyboard focus.
- Age row, lane tab, table row, row actions, Sold chart: as the mockup CSS.
- Popovers and top-bar menus: fade + 4px settle, 160ms; close instant. One open at a time; Esc / outside click close; focus returns to the opener.
- Row → vehicle sheet and accordion sections: height via `grid-template-rows: 0fr → 1fr`, 240ms (never `max-height` or `display`).
- Insights panel: fade + 6px settle 240ms. Filters dock: 16px slide + fade 320ms in, 240ms out. Modal: backdrop 160ms, panel rises 8px 240ms.
- Nothing animates on page load / state restore from the URL.

Accept:
- [ ] A Livewire update inside an open popover does not replay or close it.
- [ ] With reduced motion, every state change is instant.

## T9. Close (×) and hero count-up

Change:
- One Close control everywhere (sheet, dock, popover header, modal, Insights): 34×34 (36 on touch), radius 9, fill `--well`, inset 1px `--line-2`, × 16px `--ink-2`; hover `--wash` / `--line-3` / `--ink` 160ms; focus ring 2px. Closing Insights returns focus to the Insights button.
- Hero figure on lane switch: counts from the shown value to the new one, 700ms ease-out cubic `1-(1-t)^3`, full figures with separators every frame, tabular; a new switch cancels and continues from the current value; same value → no animation; reduced motion → instant. Run in Alpine after the Livewire update.

Accept:
- [ ] Switching All → Available → Sold → Pending → Staging counts each time; a lane opened from the URL shows its own figure (not the load-in value).

## T10. Backend data

- [ ] Add `sold_at` (set once when status becomes Sold). The Sold monthly chart (12 counts for the current year) must bucket by it; today the report uses `when_modified`.
- [ ] Decide with Ivaylo whether the Pending lane reads the status or the `pending_sale` flag (Pending is 0 at all 270 dealers checked).
- [ ] Open, not to build yet: Total discount / Total invoice (Bill, Nov 6) — would need `SUM(discount_price)`, `SUM(invoice_price)` in `VehicleCounters`.

## T11. Phones: stack the boxes (≤ 760px)

Change (mockup CSS block "MOBILE · Dec 16", JS `view` default):
- Every box full width, stacked in reading order: top bar → page line → Lot → Age mix → Value → Needs attention → Insights → list.
- Top bar not pinned; three rows: brand + tools · `Search anywhere` full width · platform menu wrapping onto two lines (no sideways scroller — its dropdowns would be clipped).
- Page line stays visible (it is the result count), on its own line under the title; action buttons wrap.
- Lot card: Age mix moves under the lane tabs (rule above it, radius `0 0 16px 16px`). Needs attention: one tile per row. Insights: the four columns stack with a rule between; By decade stays a 7-bar chart.
- List toolbar and pager wrap; list opens in card view on a phone unless the user chose a view before.
- Tapping Insights on a phone opens the panel and scrolls it to the top of the screen (smooth, 12px margin; instant under reduced motion). Closing returns focus — and the screen — to the Insights button. Desktop does not scroll.
- Table view on a phone: the column header pins at `top: 0` (nothing above it is pinned there); the desktop offset would leave it floating mid-screen.

Accept:
- [ ] At 390 and 360: no page sideways scroll on Available, Sold, Staging, Insights open, Filters open; no text clipped by a card edge.
- [ ] Desktop 1024–1920 unchanged.

## Done when

Every checkbox above passes, checked in a browser at 1920, 1440 and 1280 on all five lanes, with Insights open and closed, and once with `prefers-reduced-motion: reduce`.
