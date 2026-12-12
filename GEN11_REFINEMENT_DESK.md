# Gen 11 — refinement of the new backend (December 2026)

State file for picking this work up again. Public repo: no links to internal tools, no IP addresses,
no backend security details here. Screenshots and PDFs live only on Alex's machine
(`C:\____WORK\AAN CONTROL PANEL\COMMENT SCREENS`).

## What this is

Ivaylo's new backend (newbackendcert) was built by an agent from the Gen 11 mockup. Chris runs a
"Gen 11 Refinement Desk" (a claude.ai page; link in Chris's Slack DM to Alex, 9 Dec) that collects
input for the next refinement build. The builder reads every answer, note and screenshot on the desk.
Nothing is built until Ivaylo says go, and Chris waits for Alex's **all clear**.

- Desk: 117 items — 76 design gaps (65 cards + 11 "Anything else" per page) for Alex, backend items
  for Chris, open questions with defaults in force.
- Saving on the desk needs claude.ai signed in with the shared AAN account; it shows the name of
  that account, so Alex starts every note with "Alex:" and answers as "designer".

## Done (11 Dec 2026)

**One rule over everything:** default for every design gap is *close it — build it as the mockup*.
Real data, settings and features of the old system stay and the design adapts around them; new
features shown in the mockup wait until after go-live; where Alex answered a card, his answer wins;
anything else kept different from the mockup needs Alex's OK first.

**All 56 open design cards answered** (5 were already built). Notable calls:
- Every page: company name back in the top bar; search/bell after go-live; menus open on hover with a
  mouse (that is the mockup), on tap on touch; the full sticky stack on list pages (bar + search band
  + column heads stick as one surface, DESIGN.md §7).
- Dealer Home: Billing stays as a fourth figure; "Open website" stays — the card wrongly said the
  mockup lacks it (it has "Dealer #659 · Open website"); "classic"/"staff" tags stay, restyled.
- All Vehicles: VIN + photo count; Year/Price as the mockup's pop-up buttons; the in-list vehicle
  preview comes back (*should*), with the selected-row anchor (DESIGN.md §8).
- Dealer Login: build it **as the mockup**, video included (Alex may redesign it later).
- Manage Dealers: compact one-line rows; feature dates in a tip.
- Icons: no new icons — Insights → i-chart, feed excluded → i-rss, sale pending → i-clock, Filters
  caret → i-chev.
- Design questions: chosen status in dark ink; "Year To Date" stays left-aligned; warning triangle
  instead of the "!" tag; developer bar collapses below 1440; no phone layouts for now; icons silent
  where text is beside them.

**Entries the cards did not cover** (all on the desk, with screenshots):
1. **Page width.** Up to 1920px: full width with a 16px edge (the mockup). Above 1920: the whole app,
   header included, stops at 1920 and centres (`max-width: 1920px; margin: 0 auto`). Replaces the
   built 10vw side padding that switches on at exactly 1920 (192px margins, 1536px of content on a
   normal 1920 monitor) and leaves the header on a different edge.
2. **Dropdowns.** The built toolbar opens the system's own grey menus (Sort By, Year from/to,
   Make/Model, Rows, "Add column…"); build the mockup's pop-overs.
3. **Filters** (All Vehicles, My Work Queue): the mockup's side panel — beside the list from 1900px,
   over the list below — not a form that pushes the table down.
4. **Columns:** the mockup's pop-over panel with readable names, search, groups, "13 of 45 shown" —
   not an inline strip with raw field names.
5. **Tables at smaller widths** (seen on Manage Dealers): clipped heads, clipped Notes button,
   2–3-line rows.
6. **All Vehicles, seen live:** column widths split evenly instead of fitting content; no ⫶ control
   in column heads; an extra hint line above the table; "Columns (custom view)" → "Columns".

## Still to do

1. **Live walkthrough** of all 11 built pages next to the mockup — eyes + measurements at 1280, 1440,
   1920 and 2560 (sticky behaviour, pop-overs, widths, wrapping, states). Add findings to each page's
   "Anything else" on the desk. Needs Alex's home IP allow-listed on newbackendcert again (it is
   dynamic; ask Chris whenever it changes).
2. **Then Alex sends Chris the all clear** for the refinement build.
3. **Our own mockup homework** (the desk entries promise none of it, but the mockup should be right):
   - one Gen 11 dropdown component replacing the ~40 native `<select>`s in the mockup, including
     From/To inside the All Vehicles Year pop-over;
   - All Vehicles Columns pop-over on a ~900px-tall window: `placeColsPop` crushes both lists to
     72px (one visible row);
   - All Vehicles selected (dark) row: the VIN text is almost unreadable;
   - All Vehicles: the Listing cell breaks the row hover band and the selected-row band;
   - add the page-width rule to the mockup (`_aan-family.css`) and DESIGN.md once accepted;
   - after any mockup change: rebuild the sl11 zip (Alex uploads) and sync the GitHub Pages preview.
4. Possibly still on Alex: a logo (if the earlier "logo" item still stands).

## New features, after go-live (December walkthrough)

Same rule as before: not built now, Tony approves after go-live. Earlier lists: October in
GEN11_REVIEW_TRIAGE.md ("New features, after go-live", also on review-status.html), November in
GEN11_ROUND2_LOG.md ("New features, after go-live (round 2)"). Merge the three into one at hand-over.

- **Drag to reorder photos on the vehicle page** (Single Vehicle, Alex 11 Dec). The mockup has it as a
  "Mock addition"; the old system reorders only in Photo Studio. Now: the mockup's Photos design
  without dragging; reordering stays in Photo Studio.
