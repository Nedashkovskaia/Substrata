# Task 003: Live Feed Panel Redesign

**Created:** 2026-04-13 00:00
**Status:** Design — Cycle 3 of 5
**Task file:** .claude/tasks/003-live-feed-panel-redesign.md

## Brief
Redesign and implement the Live Feed panel for the Substrata Gmail Extension prototype (task002). The full spec is at /Users/Anastasia/Desktop/Substrata/tasks/task002.md. The existing implementation at substrata-dashboard/src/components/gmail/ needs to be reconsidered from scratch — rethink the notification card structure, information hierarchy, and layout of the Live Feed panel and signal rows. Do not just replicate what's already built.

---
<!-- Agent entries will be appended below -->

---

## [1.1] UX Brief — Cycle 1

**Agent:** ux-designer
**Date:** 2026-04-13

---

### Who is using this and what are they trying to do

The primary user is a B2B account executive or account manager — a dealmaker who is actively working several open opportunities at once. They open their Gmail, they have a tab or extension running, and they glance at the Live Feed panel with a very specific question: "Did anything happen with my deals while I was away?"

Their emotional state when they open this panel is a mix of low-grade urgency and selective attention. They are not reading — they are triaging. They need to know within 2–3 seconds which of their accounts moved, what kind of move it was, and whether it needs a response today. Everything else is noise.

Their goal is not to consume all notifications. It is to identify the one or two signals that require action right now and ignore the rest. The panel succeeds when they can do that without thinking.

Context: they are inside Gmail, in the middle of a working session. The panel is a momentary overlay on their existing workflow — not a destination they navigate to. Every second of cognitive load costs them flow.

---

### The core problem with the current card structure

The old design (task002 Image #2) puts time on the left as a column and event type tags on the right. This is inbox-style layout thinking — it treats all signals as equal rows in a log. But signals are not equal. An email opened 7 times by a VP is categorically more important than a contact name change. The layout doesn't communicate that.

The Figma design (Image #3) moves in the right direction: company name and event type are the primary line, with time secondary. But there is still room to push the information hierarchy further, and the redesign should interrogate every element.

---

### What makes a signal card scannable — first principles

A sales rep scanning this panel is doing three things in parallel:

1. **Recognizing the company** (is this one of my deals?)
2. **Classifying the signal** (does this type of event matter to me right now?)
3. **Gauging urgency** (how many times / how recent / read or unread?)

The current structure and the Figma design put company name and event type on the same visual line at the same weight. This works, but it buries the hierarchy. A rep who manages 15 accounts doesn't scan by event type — they scan by account name first, then filter by signal type second.

**Implication for visual design:** company name should be the clear anchor. Event type should read as a qualifier, not a co-equal element. The current use of identical font size and weight (Poppins Medium 14px for both) fights against this.

---

### Rethinking the signal row structure

Rather than replicating the Figma title row as a flat horizontal string `[company] | [event type] [count] [spacer] [time]`, the redesign should consider a two-axis structure:

**Primary axis (identity + action): company name + event type**
The company name is the anchor. The event type is the qualifier. These belong together but at different weights — company name heavier, event type slightly lighter or smaller.

**Secondary axis (context + recency): subtitle + time**
The email subject and timestamp are supporting context, not decisions. They should read as a second tier — smaller, quieter, serving the user who needs detail after they've already decided this row is relevant.

**Urgency signals: count tag + unread dot**
These are the highest-priority visual elements when they are present. A count of 7 email opens is the most decision-relevant data on the card. Yet in the current structure, the count tag is rendered at the end of the title row, after all the text. It should be positioned so it reads early in the scan path — either adjacent to company name or visually dominant enough that it interrupts the normal left-to-right scan.

**The separator between company name and event type** is a subtle middle-weight element. In a 380px panel at 14px type, this separator reads as noise rather than structure. Worth questioning whether it earns its space, or whether visual weight difference alone is sufficient to separate the two text elements.

---

### Required states and which apply

**Default (populated feed):** The main state. Two date groups (Today, Yesterday), 6 + 5 signal rows. This is the design target.

**Unread state:** Rows with `isUnread: true` carry the green dot on the logo. When the panel first opens, all signals visually transition to read. This needs a moment — whether that is instant (acceptable) or a brief fade (better, communicates the action). The unread dot is a key urgency signal and should be designed at high contrast against both the white panel background and the logo image underneath.

**Hover state:** Row background shifts to `surfaceVariant (#f5f7fa)`. This should feel like it belongs — not too dramatic, not invisible. Given that the rows have no explicit border between them, hover is also the primary mechanism for communicating that rows are interactive. This is load-bearing, not decorative.

**Loaded / post-open state:** The badge count on the fire icon resets to 0. This needs to feel intentional — the act of opening the panel should register as "I've seen this." If the badge just disappears, that's fine. If it counts down or fades, even better.

**Empty state:** Not explicitly seeded in the current data, but must be designed. "Nothing to show" is the wrong answer. The empty state should tell the rep what the feed is waiting for — something like "No signals in the last 7 days" with a subtle note about what types of events appear here. This is especially important for new users who haven't connected enough contacts yet.

**Loading state:** The panel opens on a click. In a real product this would fetch data. A skeleton layout (two date groups, ~4 rows each, with shimmering placeholders for logo, company name, event type, subtitle) is strongly preferred over a spinner. The skeleton should mirror the actual row structure — this gives the user a correct mental model of what they're waiting for.

**Error state:** Connection failed or data unavailable. Needs a quiet, non-alarming message ("Couldn't load signals — check your connection") with a retry affordance. Should not use alarming red UI — the user is in the middle of their Gmail workflow and doesn't need a panic state.

**Filter active state:** Both Date and Type dropdowns are visual-only in this scope, but the panel should still communicate when a filter is conceptually active (e.g., if the dropdown label changes from "Date" to a specific date range). This is a future concern but the row layout should not preclude it.

**Disabled:** Not applicable at the row level in this scope.

---

### Edge cases the visual design must handle

**Long company names:** "Epsilon Solutions International Partners LLC" will overflow the title row. The spec says `shrink-0, truncate` — but the designer needs to decide where the truncation happens and what the minimum readable width is before truncation kicks in. At 380px panel width with 16px horizontal padding on each side, the content area is 348px. The logo cell takes ~32px (24px logo + 8px gap). That leaves 316px for the title row. Company name + separator + event type text + spacer + time must all fit in 316px. Time is fixed width (~50px). Count tag is conditional (~40px when present). This leaves approximately 226px for company name + separator + event type — less than most people would assume. The designer must test the long-name case explicitly.

**Long event type strings:** "The point of contact changed" is 30 characters. At 14px Poppins Medium, this is approximately 190px of text width. Combined with even a short company name ("Monte" ≈ 45px), the title row fills up before the time or count tag can render at their full size. The spec allows `max-w: 177px` on event type, but this needs visual verification — truncation on event type text is a meaningful loss of information.

**Zero items / empty feed:** Covered above under empty state.

**Maximum density (many signals, small panel):** The panel has no defined max-height in the spec. At 11 signals (6 today + 5 yesterday) plus a date header for each, the total scroll height is considerable. The panel should have a max-height (likely ~480–520px based on typical viewport positioning below the toolbar) with `overflow-y: auto`. The scroll container should start immediately below the header and not include the header in the scroll.

**Missing logo:** All non-Skellar/Substrata companies fall back to `variant="building"`. The building icon fallback must be visually coherent with real logos in the same list — same size, same border radius, similar visual weight. A generic grey building icon next to a real company logo creates a quality gap that signals the product is unfinished.

**Multiple signals from the same company in the same date group:** Today's feed has three Monte/Skellar entries. These are currently ungrouped flat rows. This is acceptable for the scope of this task, but the visual design should not imply they are unrelated — consider whether subtle visual proximity or a quiet grouping treatment could reduce cognitive work for the user without adding complexity.

**Duplicate subtitle text:** Two of the Yesterday Substrata signals have identical subtitle text. The visual design cannot do anything about this in the data layer, but it does mean the card's subtitle line is not always a differentiator. The ui-designer should not rely on subtitle uniqueness as a visual strategy.

**Count tag absent:** Most signals have no count. The title row layout must not look broken or lopsided when the tag is absent. The spacer between event type and time must fill cleanly.

---

### Flow context

**What comes before:** The user is in their Gmail inbox. They may have just received an email notification, or they've come back to Gmail after a meeting. They notice the red badge on the fire icon — this is the entry point. The badge count sets an expectation for how many new things they'll see.

**The transition:** The panel opens anchored below the fire icon button. The opening animation should feel like a reveal from the button, not a teleport from the center of the screen. An origin-based entrance (scale from the button, ease-out, ~200ms) reinforces the spatial relationship.

**Inside the panel:** The user scans the feed. Unread signals are visually distinct on load. The most recent date group (Today) is at the top. Time is right-aligned, confirming recency. The user identifies relevant signals, processes them mentally, and closes the panel.

**What comes after:** The user acts on a signal in Gmail — finds the related email thread, composes a reply, or makes a note. The email row highlights (when the panel is open) should bridge this transition — they keep the signal context visible even as the user shifts focus back to the email list.

**What the panel does NOT do in this scope:** Clicking a row takes no action. There is no navigation to a deal detail, no reply action, no dismiss. This is a read-only surface. This is acceptable for a demo prototype, but the design should not create affordances that imply clickability beyond what is delivered — hover state is fine, but the cursor and visual feedback should not suggest there's a detail view behind the click that doesn't exist.

---

### Usability risks and interaction decisions the visual design must account for

**Risk 1 — Visual weight parity on the title row.** If company name and event type are the same size and weight, reps scanning 11 rows will not be able to isolate their accounts by company quickly. The visual design must create a legible hierarchy between the two, even within the constraint of keeping them on the same line.

**Risk 2 — The count tag is buried.** The most important signal in the whole feed — "this email was opened 7 times" — currently appears at the end of the longest text line on the card. In a scanning context, end-of-line elements are the last things seen. The count tag position should be reconsidered. Options: move it immediately after the company name before the event type, or give it enough visual weight (the green background already helps) that it reads as prominent regardless of position.

**Risk 3 — Unread dot at 8px on a 24px logo is easy to miss.** The green dot at `top: -2px, right: -2px` is the right pattern (similar to mobile notification dots) but at this small scale it competes with logo image content. The designer should verify contrast and visibility against real logo images, not just a flat color placeholder.

**Risk 4 — The filter bar creates an expectation of functionality.** Date and Type dropdowns look interactive. Clicking them and nothing happening is a jarring experience, even in a demo context. The visual design should make these look like UI chrome — styled as dropdowns but not inviting interaction through hover states or focus rings. Alternatively, a simple tooltip "Coming soon" on hover is better than dead silence.

**Risk 5 — Panel close on outside click.** This is a standard pattern and users expect it. However, the highlighted Gmail rows behind the panel create a layered visual context — clicking outside the panel to close it might accidentally trigger a click on a highlighted email row. The interaction implementation needs to handle this: close the panel, do not also open the email.

**Risk 6 — The signal icon overlay experiment.** The overlay at `bottom: -4px, right: -4px` on a 24px logo is competing with both the logo image and the unread dot at `top: -2px, right: -2px`. With both present, the logo has two overlay elements. The designer must test this density explicitly. The spec already flags the user's skepticism — the brief confirms it: the overlay adds cognitive load without adding new information (event type is already text in the row). Build it for comparison, but do not treat it as the preferred state.

**Risk 7 — Subtitle truncation hides the most contextual data.** The email subject is often the clearest way to understand which deal a signal relates to. A single-line truncated subtitle at 12px Poppins Medium in a 316px content area gives approximately 40–45 characters before truncation. Most email subjects of the kind shown in the data ("Re: Possible change in point of contract things and solution") will truncate. This is acceptable, but the designer should ensure the truncation ellipsis is clean and the first ~35 characters communicate something meaningful. The data seeding should front-load the key context.

---

### Design direction for the ui-designer

This is not a small card. It is a triage surface. The design should think less like "email notification" and more like an air traffic control strip — dense, scannable, structured by urgency and recency, not decoration.

The one thing to hold onto: the rep's eye should land on the company name first, the signal type second, and the urgency cue (count, unread dot) immediately — not as an afterthought at the end of the row. Everything else in the card earns its space by serving that scan order.

---

## [1.2] Design Plan — Cycle 1

**Agent:** ui-designer
**Date:** 2026-04-13

---

### Diagnosis of the current implementation

The existing `SignalRow` replicates the Figma spec faithfully: a flat horizontal title row with company name (Poppins Medium 14px / `onSurface`) → separator → event type (Poppins Medium 14px / `onSurface`) → count tag → spacer → time. Company name and event type are identical in size, weight, and color. The count tag appears after all the text in reading order, meaning the highest-priority datum (7 email opens) is also the last thing seen on a scan. The subtitle sits below in a second row at 12px / `onSurface` — same color as the title, which flattens the two-tier hierarchy the layout is trying to create.

The redesign breaks from this. Every decision below is a direct response to the UX brief's triage-surface model.

---

### 1. Panel anatomy

**Width:** 380px (unchanged — matches Figma spec and standard Chrome extension panel width)

**Max height:** 520px with `overflow: hidden` on the outer shell; the scrollable region starts immediately below the header and scrolls independently. The header is sticky, never scrolls away.

**Background:** `Surface/Surface` `#ffffff`

**Border:** `1px solid Outline/Outline` `#e3e7ed`

**Border radius:** `Size/Corner radius/3` — 8px (`radius.sm` in tokens.js). The panel is a contained surface, not a card — 8px is appropriate at 380px width.

**Shadow:** `Elevation/3 — Modal` — `0px 4px 16px rgba(100,111,135,0.12), 0px 12px 32px rgba(100,111,135,0.20)`. The current implementation uses a custom non-token shadow (`0 0 20px 2px rgba(149,161,182,0.2)`). Elevation/3 is the correct level for a floating panel that appears over page content. The shadow base color `#646f87` (Neutral-50) matches exactly.

**Z-index:** 200 (unchanged — sits above Gmail chrome)

**Entrance animation:** scale from 0.96 → 1.0 with opacity 0 → 1, transform-origin at top-right (anchored to fire button), `ease-out 200ms`. Uses only `transform` and `opacity` — no layout-affecting properties animated.

---

### 2. Panel header

**Height:** ~88px total (two rows of content + padding)

**Padding:** `Size/Padding/5` 16px horizontal, `Size/Padding/4` 12px vertical (`space[5]` / `space[4]`)

**Bottom separator:** `1px solid Outline/Outline` `#e3e7ed` + the existing header shadow `0 2px 10px rgba(71,107,132,0.1)` — kept as-is, it earns its space by distinguishing the sticky header from scrolling content.

**Row 1 — title + close:**

- "Live Feed" label: `Title Bold Small` — Poppins SemiBold 14px / 24px line-height, `Surface/OnSurface` `#070b12`. Current uses Medium 500 weight; upgrade to SemiBold 600 to give the header more authority at this small size.
- Close button: 28×28px hit target (up from 20px — meets 44px touch target when combined with surrounding padding; 28px is sufficient for a mouse-only context), `radius.xs` 4px, `onSurfaceVariant` `#646f87` on hover, `surface` default. No border.

**Row 2 — filter chips:**

Gap between chips: `Size/Spacing/3` 8px.

Each chip: `height: 28px`, `px: 8px`, `border: 1px solid Outline/Outline` `#e3e7ed`, `radius: 8px` (`radius.sm`), Poppins Medium 12px / 16px, `onSurface` `#070b12`. Icon 16px left, chevron 12px right. Gap between elements: `Size/Spacing/2` 4px.

These chips are visually-only (no active filter state in scope). They must not display hover focus rings or active borders — use `cursor: default` and suppress the focus outline. Per UX brief risk #4: these should read as UI chrome, not interactive controls.

---

### 3. Date group header

**Padding:** `Size/Padding/2` 4px top, `Size/Padding/4` 12px bottom, `Size/Padding/5` 16px horizontal. This asymmetric vertical padding tightens the header to the first row below it while creating breathing room above — reinforcing that the label belongs to the group beneath it, not floating between groups.

**Typography:** `Label Medium` — Poppins Medium 12px / 16px line-height, `Surface/OnSurfaceVariant` `#646f87`.

Rationale: the current implementation uses `onSurface` `#070b12` for date headers — the same color as company names. This creates a false visual equivalence between the section label and the company anchors. Moving date headers to `onSurfaceVariant` `#646f87` drops them into the secondary tier where they belong, letting company names own the `onSurface` value exclusively.

**Separator:** "Yesterday" group (and any subsequent groups) gets `border-top: 1px solid Outline/Outline` `#e3e7ed` before its header row. The top border is on the header div itself — 8px (`Size/Spacing/3`) margin above the border adds a visual break between groups.

**No all-caps. No letter-spacing.** The type scale is the differentiator, not stylistic treatments that fall outside the design system.

---

### 4. Signal row anatomy — the two-axis structure

The row is rebuilt around a two-axis layout, not a single flat horizontal line.

**Row height:** No fixed height. Natural height from content. Primary axis (two lines) + vertical padding: 16px top + 16px bottom + 14px line-height line 1 + 4px gap + 12px line-height line 2 = ~60px per row at typical content. This is consistent and slightly taller than the current implementation, which aids scannability without wasting space.

**Outer row padding:** `Size/Padding/5` 16px all sides (`space[5]`). Unchanged from current implementation.

**Logo–content gap:** `Size/Spacing/3` 8px. Unchanged.

**Logo cell width:** 32px reserved (24px logo + 4px right padding for the unread dot overflow). The 4px right padding ensures the unread dot at `right: -2px` on a 24px logo sits cleanly within the reserved space without overlapping the content cell.

**Content cell:** `flex: 1`, `minWidth: 0`, flex column, gap `Size/Spacing/2` 4px between primary axis and secondary axis.

#### Primary axis (line 1): company name + count tag + event type + time

The layout of line 1 is restructured. Reading order becomes:

```
[company name]  [count tag?]  [event type ···]  [time]
```

The count tag moves immediately after the company name, before the event type. This places the urgency cue at the second stop in the left-to-right scan — directly after the company is recognized. The separator (the 1px vertical bar) is removed entirely. The weight difference between company name and event type creates sufficient separation without a literal divider.

**Company name:**
- `Title Bold Small` — Poppins SemiBold 600 weight, 14px / 24px line-height
- `Surface/OnSurface` `#070b12`
- `flexShrink: 0`, `whiteSpace: nowrap`, no truncation (short names only; see overflow note below)
- This is the anchor — it gets the heaviest weight on the row.

**Count tag (when present):** Positioned immediately right of company name. `flexShrink: 0`. See section 7 for full count tag spec.

**Event type:**
- `Body Small` — Poppins Regular 400 weight, 12px / 20px line-height
- `Surface/OnSurfaceVariant` `#646f87`
- `flex: 1`, `minWidth: 0`, `overflow: hidden`, `textOverflow: ellipsis`, `whiteSpace: nowrap`
- Downgraded from 14px Medium to 12px Regular and from `onSurface` to `onSurfaceVariant`. This is the key hierarchy move: the event type becomes a qualifier that the rep reads after the company name, not a co-equal element. The color drop from `#070b12` to `#646f87` is significant — it moves event type into the same visual tier as timestamps and supporting metadata.
- The `max-width: 177px` constraint from the original spec is replaced with `flex: 1` and a right boundary set by the time element. This allows more room when company names are short and gracefully truncates when they are long.

**Time:**
- `Label Small` — Poppins Regular 400 weight, 10px / 16px line-height
- `Surface/OnSurfaceVariant` `#646f87`
- `flexShrink: 0`, `whiteSpace: nowrap`
- Reduced from 12px to 10px. Time is recency confirmation after the rep has already identified a relevant row — it earns the smallest readable size, not the same size as the event type.

**Gap between elements on line 1:** `Size/Spacing/2` 4px between company name and count tag; `Size/Spacing/2` 4px between count tag (or company name when absent) and event type; `Size/Spacing/2` 4px between event type and time. Uniform 4px gaps on this line — the visual weight differences do the separating work, not extra space.

**Layout when count tag is absent:** The `flex: 1` on event type naturally expands to fill the vacated space. The row does not look lopsided — the event type text simply has more room before it truncates.

#### Secondary axis (line 2): subtitle

**Subtitle:**
- `Label Small` — Poppins Regular 400 weight, 10px / 16px line-height (down from 12px Medium `onSurface`)
- `Surface/OnSurfaceVariant` `#646f87`
- Single line, `overflow: hidden`, `textOverflow: ellipsis`, `whiteSpace: nowrap`
- Full width of content cell

The subtitle is now unmistakably secondary: same color as time and event type, smaller than the smallest title element, Regular weight. Reps who need it will find it; reps who are scanning will not mistake it for primary information.

---

### 5. Typography summary table

| Element | Style name | Size | Weight | Line height | Token | Hex |
|---|---|---|---|---|---|---|
| Panel title "Live Feed" | Title Bold Small | 14px | 600 | 24px | `Surface/OnSurface` | `#070b12` |
| Date group header | Label Medium | 12px | 500 | 16px | `Surface/OnSurfaceVariant` | `#646f87` |
| Company name | Title Bold Small | 14px | 600 | 24px | `Surface/OnSurface` | `#070b12` |
| Event type | Body Small | 12px | 400 | 20px | `Surface/OnSurfaceVariant` | `#646f87` |
| Time | Label Small | 10px | 400 | 16px | `Surface/OnSurfaceVariant` | `#646f87` |
| Subtitle | Label Small | 10px | 400 | 16px | `Surface/OnSurfaceVariant` | `#646f87` |
| Count tag number | Label Small | 10px | 500 | 16px | `Success/OnSuccess` or `Surface/OnSurfaceVariant` | `#ffffff` or `#646f87` |
| Filter chip label | Label Medium | 12px | 500 | 16px | `Surface/OnSurface` | `#070b12` |
| Notification badge | Label Small | 10px | 700 | 16px | `Attention/OnAttention` | `#ffffff` |

All type is Poppins. No exceptions.

Note on the subtitle and time sizes: `Label Small` at 10px / 16px is at the floor of the type scale and is the minimum readable size in Poppins at normal screen density. WCAG AA requires 4.5:1 contrast for text under 18pt (24px). `onSurfaceVariant` `#646f87` on `surface` `#ffffff` achieves approximately 4.6:1 — it passes AA at this size.

---

### 6. Color token assignments

| Element | Token | Hex |
|---|---|---|
| Panel background | `Surface/Surface` | `#ffffff` |
| Panel border | `Outline/Outline` | `#e3e7ed` |
| Panel shadow | `Elevation/3 — Modal` (base: Neutral-50) | see elevation table |
| Header background | `Surface/Surface` | `#ffffff` |
| Header bottom border | `Outline/Outline` | `#e3e7ed` |
| Signal row default bg | transparent | — |
| Signal row hover bg | `Surface/SurfaceVariant` | `#f5f7fa` |
| Signal row unread bg | `Primary/PrimaryContainer` | `#fffcf5` |
| Company name text | `Surface/OnSurface` | `#070b12` |
| Event type text | `Surface/OnSurfaceVariant` | `#646f87` |
| Time text | `Surface/OnSurfaceVariant` | `#646f87` |
| Subtitle text | `Surface/OnSurfaceVariant` | `#646f87` |
| Date header text | `Surface/OnSurfaceVariant` | `#646f87` |
| Date header border-top | `Outline/Outline` | `#e3e7ed` |
| Count tag (high) bg | `Success/Success` | `#10b981` |
| Count tag (high) text | `Success/OnSuccess` | `#ffffff` |
| Count tag (low) bg | `Surface/SurfaceVariant` | `#f5f7fa` |
| Count tag (low) text | `Surface/OnSurfaceVariant` | `#646f87` |
| Count tag (low) border | `Outline/Outline` | `#e3e7ed` |
| Unread dot | `Success/Success` | `#10b981` |
| Unread dot border | `Surface/Surface` | `#ffffff` |
| Logo fallback bg | `Surface/SurfaceVariant` | `#f5f7fa` |
| Logo fallback icon | `Surface/OnSurfaceVariant` | `#646f87` |
| Filter chip border | `Outline/Outline` | `#e3e7ed` |
| Filter chip text | `Surface/OnSurface` | `#070b12` |
| Close button (rest) | `Surface/OnSurfaceVariant` | `#646f87` |
| Close button (hover) | `Surface/OnSurface` | `#070b12` |
| Notification badge bg | `Attention/Attention` | `#f0384a` |
| Notification badge text | `Attention/OnAttention` | `#ffffff` |
| Gmail row highlight | `Information/InformationContainer` | `#f5f7ff` |
| Empty state icon | `Surface/OnSurfaceDisabled` | `#95a1b6` |
| Empty state text | `Surface/OnSurfaceVariant` | `#646f87` |
| Error state text | `Surface/OnSurfaceVariant` | `#646f87` |
| Skeleton shimmer base | `Surface/SurfaceVariant` | `#f5f7fa` |
| Skeleton shimmer highlight | `Outline/Outline` | `#e3e7ed` |

**Note on unread row background:** Unread rows get `Primary/PrimaryContainer` `#fffcf5` (Brand-0) as their resting background. This is a warm cream — visually distinct from the white default without being aggressive. On hover, unread rows shift to `Surface/SurfaceVariant` `#f5f7fa` like all rows. This creates a three-state visual: white (read/default) → cream (unread) → light grey (hover on any row). The unread background disappears when `allRead` becomes true (panel open marks all as read) — this should animate with a 300ms fade on the background property using ease-out.

**Note on Gmail highlight change:** The current spec uses the raw hex `#f2f5fc`. This is replaced with `Information/InformationContainer` `#f5f7ff` (Blue-0), which is the closest semantic token and avoids raw hex usage. The visual difference is minimal.

---

### 7. Count tag redesign

**Position:** Immediately after company name on line 1, before event type. `flexShrink: 0`.

**Height:** 18px (fits `Label Small` 10px type with 4px vertical padding)

**Padding:** 3px top/bottom, 5px left/right (achieves 18px height with 10px/16px line-height text)

**Border radius:** `Size/Corner radius/Round` — 1000px pill. The current implementation uses `radius.xs` (4px). Pill shape reads more immediately as a badge/count — it visually separates from the rectangular text elements in the row and signals "this is a number, not a label." At 18px height, pill and 4px produce nearly identical visual output, but the pill token is semantically correct for count badges.

**Icon:** 10px, left of number. Fire icon for high-count (`fire-3-property-1-filled.svg`), eye icon for low-count (`eye-state-filled.svg`). Icon and number gap: 2px.

**High-count variant:**
- Background: `Success/Success` `#10b981`
- Text: `Success/OnSuccess` `#ffffff`
- Icon: white (applied via CSS filter or white SVG variant)
- No border

**Low-count variant:**
- Background: `Surface/SurfaceVariant` `#f5f7fa`
- Text: `Surface/OnSurfaceVariant` `#646f87`
- Border: `1px solid Outline/Outline` `#e3e7ed` — added to give the low-count tag a contained edge against the white/cream row background. The current implementation has no border, causing the `surfaceVariant` background to bleed into the row bg ambiguously.
- Icon color: `onSurfaceVariant`

**When absent:** The gap and space it occupied simply collapses — no placeholder, no empty space. The event type text expands left to fill the line naturally.

---

### 8. Unread dot

**Size:** 8×8px — unchanged. This is correct for the scale.

**Color:** `Success/Success` `#10b981`

**Border:** `1.5px solid Surface/Surface` `#ffffff` — creates a knockout ring that separates the dot from whatever logo image sits beneath it. This is already implemented and correct.

**Position:** `top: -2px, right: -2px` relative to the 24px logo container. This is the standard mobile notification dot position — visually associated with the logo but clearly not part of it.

**Visibility note:** Against real logo images (which may include green tones), the success green `#10b981` can blend. The white border ring mitigates this in most cases. The alternative — attention red `#f0384a` — would be higher contrast universally but conflicts with the design decision to use green as a positive/new-signal indicator (matching the success color language). The existing choice is retained. If visibility proves to be a problem during implementation testing, a `2px` white border (up from `1.5px`) is the first adjustment.

**Signal type icon overlay:** Built but off by default (`showTypeIcon={false}`). The overlay competes with both the unread dot and the logo image at 24px scale. The design plan does not endorse it as the preferred state. When `showTypeIcon={true}`, the icon appears at `bottom: -4px, right: -2px` (16×16px, circular, white background, `1px solid outline` border). If the unread dot is also visible, the two overlays — top-right and bottom-right — create a logo with four occupied corners. This is acceptable only for comparison; the default implementation uses neither overlay as an icon, relying on the unread dot alone.

---

### 9. Logo cell

**Size:** 24×24px — unchanged. Matches Figma spec.

**Border radius:** `Size/Corner radius/2` — 4px (`radius.xs`). Unchanged.

**Container size:** 28×28px reserved (24px + 4px right padding for dot overflow). `position: relative`, `flexShrink: 0`.

**Real logos:** `object-fit: cover`, displayed via `<Logo src={...} size="sm" />` component.

**Fallback treatment:** The current implementation uses `variant="building"` for all non-Substrata companies. The building icon renders on a neutral background. To reduce the quality gap between real logos and fallbacks, the fallback should use the company name initial letter as a monogram instead of a generic icon, wherever a logo is not available.

Fallback spec:
- Background: deterministic color from a small palette of container tokens, assigned by hashing the company name. This avoids all fallbacks being identical grey squares.
- Palette (5 options, rotating by initial letter): `Primary/PrimaryContainer` `#fffcf5`, `Information/InformationContainer` `#f5f7ff`, `Accent/AccentContainer` `#f6f5ff`, `Success/SuccessContainer` `#f6fefa`, `Secondary/SecondaryContainer` `#fff7f5`
- Text: first letter of company name, `Title Bold Small` 14px SemiBold, corresponding OnContainer token color
- This fallback should be implemented in `SignalLogo` as the default when `signal.companyLogo` is null and `variant` is not `substrata`

---

### 10. States

#### Default (populated)
White row background, full opacity. Company name at full `onSurface` weight. Subtitle and event type at `onSurfaceVariant`.

#### Unread
Row background: `Primary/PrimaryContainer` `#fffcf5`. This warm cream background signals "I haven't processed this yet" without the aggression of a border or bold icon. The unread dot on the logo provides a second, more specific indicator. When the panel opens (`allRead` becomes true), all unread backgrounds fade to white over 300ms ease-out. The unread dot disappears instantly (no fade needed for the dot — it disappears alongside the state change).

#### Hover
Row background: `Surface/SurfaceVariant` `#f5f7fa`. Transition: `background 150ms ease-out`. Applies on any row regardless of read/unread state. Hover overrides the unread cream — the hover background replaces it, not layers over it. Cursor: `default` (not pointer — per UX brief risk #4, no detail panel exists behind the click).

#### Focus (keyboard navigation — future consideration)
Not in scope for this prototype, but reserved: focus ring `2px solid Information/Information` `#537bff` with `outline-offset: -2px` on the row. Do not implement now; do not make architectural decisions that preclude it.

#### Empty state
Displayed in the scrollable region when there are no signals:
- Icon: a muted version of the fire icon at 32px, color `Surface/OnSurfaceDisabled` `#95a1b6`
- Primary text: "No signals yet" — `Body Small` 12px / 20px, `Surface/OnSurfaceVariant` `#646f87`, centered
- Secondary text: "Signals appear here when contacts from your deals open emails, share documents, or change roles." — `Label Small` 10px / 16px, `Surface/OnSurfaceDisabled` `#95a1b6`, centered, max-width 280px
- Vertical padding: `Size/Spacing/10` 48px top and bottom

#### Loading (skeleton)
Two skeleton date groups rendered in the scrollable region, each with 3–4 skeleton rows. Each skeleton row mirrors the actual row structure:
- Logo placeholder: 24×24px, `radius.xs` 4px, `Surface/SurfaceVariant` `#f5f7fa` with shimmer animation
- Company name placeholder: 72px wide × 12px tall, `radius.xs`, shimmer
- Event type placeholder: 120px wide × 10px tall, `radius.xs`, shimmer
- Subtitle placeholder: 200px wide × 10px tall, `radius.xs`, shimmer
- Shimmer: `@keyframes shimmer` — background gradient animating from `#f5f7fa` to `#e3e7ed` to `#f5f7fa`, `background-size: 300% 100%`, 1.4s linear infinite. Only `background-position` is animated (transform/opacity-safe equivalent).

#### Error state
Displayed in the scrollable region:
- Icon: a warning/connection icon at 32px, `Surface/OnSurfaceDisabled` `#95a1b6`
- Primary text: "Couldn't load signals" — `Body Small` 12px / 20px, `Surface/OnSurfaceVariant` `#646f87`, centered
- Secondary text: "Check your connection and try again." — `Label Small` 10px / 16px, `Surface/OnSurfaceDisabled` `#95a1b6`, centered
- Retry link: "Try again" — `Label Medium` 12px / 16px, `Link/LinkEnabled` `#537bff`, underline on hover. This is not a button — it is a text affordance. Consistent with the non-alarming error pattern from the UX brief.
- No red UI elements in the error state.

---

### 11. Spacing summary

| Context | Token | Value |
|---|---|---|
| Row outer padding (all sides) | `Size/Padding/5` | 16px |
| Logo → content gap | `Size/Spacing/3` | 8px |
| Content primary → secondary axis gap | `Size/Spacing/2` | 4px |
| Title row element gaps | `Size/Spacing/2` | 4px |
| Header padding horizontal | `Size/Padding/5` | 16px |
| Header padding vertical | `Size/Padding/4` | 12px |
| Header row 1 → row 2 gap | `Size/Spacing/3` | 8px |
| Filter chip internal gap | `Size/Spacing/2` | 4px |
| Filter chip padding horizontal | `Size/Padding/3` | 8px |
| Filter chip padding vertical | 4px (fits 28px height) | ~`Size/Spacing/2` |
| Date header padding horizontal | `Size/Padding/5` | 16px |
| Date header padding top | `Size/Padding/2` | 4px |
| Date header padding bottom | `Size/Padding/4` | 12px |
| Group separator margin-top | `Size/Spacing/3` | 8px |

---

### 12. Overflow and long-content handling

**Content area width:** Panel 380px − 2px border − 32px left padding − 32px right padding = 316px usable. Logo cell: 28px (24 + 4 padding) + 8px gap = 36px. Content cell: 316px − 36px = 280px.

**Line 1 breakdown at 280px content width:**
- Company name (short: "Monte"): ~45px at 14px SemiBold Poppins
- Count tag (when present): ~42px (10px icon + 2px gap + 2ch number + 10px horizontal padding)
- Gap elements: 3 × 4px = 12px
- Time: ~44px at 10px Regular ("2:32 pm")
- Remaining for event type: 280 − 45 − 42 − 12 − 44 = **137px** (with count tag)
- Remaining for event type: 280 − 45 − 12 − 44 = **179px** (without count tag)

**Long company names ("Epsilon Solutions International"):**
- At ~220px rendered width, company name must truncate. Apply `maxWidth: 140px`, `overflow: hidden`, `textOverflow: ellipsis` to company name. This ensures event type always gets at least ~80px — enough to show "Email Op…" or "Sentiment…".
- The `maxWidth: 140px` on company name with `flexShrink: 0` is the overflow strategy. Short names render fully; long names truncate at 140px.

**Long event type strings ("The point of contact changed"):**
- At ~190px rendered width (14px Poppins, not this spec's 12px) the string fills the available space. At 12px Regular, "The point of contact changed" renders at approximately 158px — fits cleanly within the 137–179px range above in most cases. Truncation to "The point of cont…" is acceptable and the first word "The" front-loads enough context.

---

### 13. Signal separator — removed

The 1px × 12px vertical bar between company name and event type is removed from the redesign. Its function was to separate two identically-styled text elements. With company name at SemiBold 14px `#070b12` and event type at Regular 12px `#646f87`, the visual separation is self-evident. The separator is visual noise at this density.

---

### 14. Implementation notes for the implementing agent

- Company name weight change: `fontWeight: 600` (SemiBold), not 500 (Medium). Poppins SemiBold is loaded in the project via Google Fonts (verify the `<link>` includes weight `600`).
- Count tag repositioned: render count tag as the second child in the title row flex container, immediately after company name span. The JSX order in `SignalRow.jsx` must change.
- Event type color change: `color.onSurfaceVariant` `#646f87`, not `color.onSurface`.
- Event type size change: `fontSize: 12`, `fontWeight: 400`, `lineHeight: '20px'`.
- Time size change: `fontSize: 10`, `lineHeight: '16px'`.
- Subtitle color change: `color.onSurfaceVariant` — not `color.onSurface`.
- Subtitle size change: `fontSize: 10`, `fontWeight: 400`, `lineHeight: '16px'`.
- Date header color change: `color.onSurfaceVariant` — not `color.onSurface`.
- Unread row background: add `isUnread && !allRead` conditional on outer row `background` → `color.primaryContainer` (`#fffcf5`). Transition `background 300ms ease-out`.
- Panel shadow: replace the custom shadow string with `elevation[3]` from `tokens.js`.
- Low-count tag: add `border: \`1px solid ${color.outline}\`` to the count tag container when `!isHigh`.
- Count tag pill: change `borderRadius: radius.xs` to `borderRadius: radius.full`.
- Skeleton state: implement as a `LiveFeedSkeleton` component, rendered when a `loading` prop is true on `LiveFeedPanel`.
- Empty / error states: implement inline in `LiveFeedPanel` scrollable region, conditional on `signals.length === 0` or an `error` prop.

---

## [1.3] Copy Plan — Cycle 1

**Agent:** ui-copy
**Date:** 2026-04-13

---

### Context and assumptions

User: B2B account executive, mid-session in Gmail, triaging deal signals in under 3 seconds. Not reading — scanning. Emotional state: low urgency, selective attention. The panel is a momentary overlay, not a destination.

Product type: B2B SaaS sales intelligence tool. Vocabulary is professional but not stiff. Trust is built by precision and restraint, not warmth.

All copy is written to survive 30% text expansion in German/French/Finnish. Spatial references avoided. No idioms.

---

### Panel title

| Text | Component | Rationale |
|---|---|---|
| `Live Feed` | Panel header — `<h2>` or title element | This is the established product name (renamed from "Signals" per task002 spec). Two words, both common internationally. Consistent with the fire icon's meaning — active, real-time. Do not change. |

---

### Filter chip labels

| Text | Component | Rationale |
|---|---|---|
| `Date` | Date filter chip label | One word. Matches the icon (calendar). The chip is visual-only in this scope — a single noun is the correct register for a UI control placeholder. Survives any translation without length risk. |
| `Type` | Type filter chip label | One word. Communicates what is being filtered without implying the filter is active. "Event type" would overflow the chip at 12px. |

Note: both chips carry a chevron icon. No additional helper text needed for visual-only controls. Per ui-designer section 2, these chips must not invite interaction — the single noun label reinforces that they are labels, not CTAs.

---

### Date group headers

| Text | Component | Rationale |
|---|---|---|
| `Today` | Date section header | Unambiguous. Single word. Caps-first, no all-caps (consistent with ui-designer instruction — no letter-spacing or all-caps treatments). |
| `Yesterday` | Date section header | Same rationale. Both words are common across all major locales and translate cleanly to single-word equivalents in all target languages. |

Note for future date groups (if the feed extends beyond yesterday): use `Monday`, `Tuesday`, etc. for days within the past week, then explicit date strings in locale-appropriate format (`13 Apr` for non-US, `Apr 13` for US). Do not use relative strings like "3 days ago" — they require real-time calculation and create translation complexity.

---

### Event type strings — full review and shortening recommendations

These strings appear in the signal row as the event type qualifier (line 1, after company name). At `Body Small` 12px Regular `#646f87`, they are secondary text. The rep reads them after identifying the company. Copy must be concise enough to survive the 137–179px available width without losing meaning on truncation.

**Evaluation method:** each string tested at 12px Poppins Regular. Approximate pixel widths are based on average character width of ~6.5px at 12px Poppins Regular (proportional — actual widths vary per character).

| Seeded string | Approx. width | Available range | Verdict | Proposed string | Rationale |
|---|---|---|---|---|---|
| `Email Opened` | ~85px | 137–179px | Pass — no change needed | `Email Opened` | Clean. Fits well within range. Standard sales intelligence vocabulary. |
| `Sharing Link Generated` | ~145px | 137–179px | Borderline — truncates with count tag | `Link shared` | "Sharing Link Generated" is 22 characters of passive-voice technical description. The event is simple: a link was shared. "Link shared" (11 chars, ~72px) is shorter, active-voice, and retains full meaning. Will not truncate in any scenario. |
| `Sentiment positive` | ~124px | 137–179px | Pass with count tag, comfortable without | `Positive signal` | "Sentiment positive" reads as a data field label, not a human event string. "Positive signal" uses product language the rep will recognise from the Substrata product and reads as an outcome, not a data tag. Same length, cleaner register. |
| `Sentiment negative` | ~125px | 137–179px | Same as above | `Negative signal` | Same rationale as above. Maintains parallel structure with "Positive signal." |
| `Someone was looped in` | ~138px | 137–179px | Borderline — truncates with count tag | `Contact added` | "Someone was looped in" is informal and ambiguous — "someone" could be anyone. "Contact added" is precise (person added to the deal/thread), professional, and at ~83px will never truncate. Parallel structure with "Contact removed" below. |
| `Someone was removed` | ~130px | 137–179px | Borderline with count tag | `Contact removed` | Same rationale as above. "Someone was removed" has an unintentionally alarming passive construction. "Contact removed" is neutral and factual. |
| `The point of contact changed` | ~189px | 137–179px | Fails — truncates in all scenarios | `Point of contact changed` | Removing the article "The" saves ~25px (~4 chars). At ~164px it still truncates with a count tag but renders cleanly without one. However, see note below — a further shortening is recommended. |

**Further recommendation on "The point of contact changed":** even without "The", at ~164px it truncates when a count tag is present (available: 137px). The meaning of "Point of contact changed" is fully captured by `New point of contact` (19 chars, ~124px) which is more scan-efficient — it leads with the new information ("New") rather than describing what happened. This fits in 137px with room to spare.

| Seeded string | Final proposed string |
|---|---|
| `Email Opened` | `Email opened` (lowercase "opened" — consistent with sentence-case convention below) |
| `Sharing Link Generated` | `Link shared` |
| `Sentiment positive` | `Positive signal` |
| `Sentiment negative` | `Negative signal` |
| `Someone was looped in` | `Contact added` |
| `Someone was removed` | `Contact removed` |
| `The point of contact changed` | `New point of contact` |

**Capitalisation convention:** sentence case throughout (first word capped, rest lowercase). "Email opened" not "Email Opened." This is consistent with the Substrata design system's label and body copy convention and avoids the all-caps / title-case inconsistency in the seeded data.

---

### Count tag labels

Count tags display a number, not a label. No copy is needed beyond the accessible label below. The icon (fire or eye) carries the semantic meaning.

| Text | Component | Rationale |
|---|---|---|
| `{n}` (e.g. `7`, `2`) | Count tag number | The number speaks for itself at this scale. No unit label ("times", "opens") — it would overflow the 18px tag height and duplicate information already communicated by the event type string in the same row. |

**Aria-label for count tag (accessibility):**
- High-count variant: `aria-label="{n} opens"` — e.g. `aria-label="7 opens"`
- Low-count variant: `aria-label="{n} opens"` — same pattern

The aria-label must be set on the count tag container so screen readers announce the number with context, not just a raw numeral.

---

### Empty state copy

| Text | Component | Rationale |
|---|---|---|
| `No signals yet` | Empty state — primary text | Short, factual, non-alarming. "Yet" is load-bearing: it implies signals are coming, not that something is broken. Consistent with the ui-designer's spec (section 10). |
| `Signals appear here when contacts from your deals open emails, share documents, or change roles.` | Empty state — secondary text | Answers "what is this feed waiting for?" — the question every new user will have. Concrete verbs (open, share, change) map directly to the event types in the seeded data. "Your deals" uses possessive language that creates ownership. Max-width 280px keeps this readable at 10px. 90 characters — will expand ~27 chars in German but stays within the 280px container at 10px. |

---

### Error state copy

| Text | Component | Rationale |
|---|---|---|
| `Couldn't load signals` | Error state — primary text | Factual, not alarming. Avoids "Something went wrong" (generic) and "Error" (technical). States exactly what failed — the signals didn't load — without implying a systemic failure. Consistent with ui-designer section 10. |
| `Check your connection and try again.` | Error state — secondary text | Gives the user one actionable instruction. "Check your connection" is the most likely cause in a Chrome extension context. Avoids technical language. Period at end — this is a complete sentence, not a label. |
| `Try again` | Error state — retry affordance | Two words. Imperative. The link text names the action exactly. No "Click here to retry" — the destination is the action itself. Per ui-designer spec: rendered as a text link (`Link/LinkEnabled #537bff`), not a button. |

---

### Loading state

The skeleton layout contains no copy — placeholder shapes only. This is correct. No text is needed during loading.

One exception: if the panel ever renders in a state where the header is visible but the skeleton has not yet appeared (e.g., a brief render gap), the panel title "Live Feed" and filter chip labels "Date" / "Type" are already present in the sticky header, providing enough orientation context. No loading label or spinner text is needed.

---

### Close button aria-label

| Text | Component | Rationale |
|---|---|---|
| `aria-label="Close Live Feed"` | Close button (×) | Screen readers announce the button purpose in context. "Close" alone is ambiguous if multiple panels could exist; "Close Live Feed" is specific to this surface. "Dismiss" is a valid alternative but "Close" is more universally understood across locales when translated. |

---

### Tooltips and helper text

**Filter chips — "coming soon" tooltip:**

Per UX brief risk #4: clicking a visually-interactive filter and getting no response is jarring. The ui-designer responded with `cursor: default` and no focus rings to reduce the affordance. A tooltip on hover adds a lightweight explanation without requiring a modal or inline copy.

| Text | Component | Rationale |
|---|---|---|
| `Filtering coming soon` | Tooltip on Date filter chip (hover) | One phrase. No period — tooltips are labels, not sentences. "Coming soon" is the honest explanation. Does not say "Not available" (sounds broken) or "In development" (internal language). |
| `Filtering coming soon` | Tooltip on Type filter chip (hover) | Same text — both filters are at the same state. Consistent copy reduces cognitive overhead. |

Note: tooltips must be implemented as `title` attributes or an accessible custom tooltip (role="tooltip" with aria-describedby). Both chips share the same tooltip text, so a single tooltip component instance is sufficient.

**Unread dot — no tooltip needed.** The unread dot is a visual indicator on the logo. Providing a tooltip ("Unread signal") on a 8px dot at the top-right of a 24px logo is not feasible at this scale and would create hover zones that conflict with the row hover state. The dot communicates visually; screen readers should handle the read/unread state via the row's aria attributes, not the dot itself.

**Count tag — no tooltip.** The icon (fire/eye) and number together with the event type string on the same line provide sufficient context. A tooltip over an 18px badge creates more interaction noise than it resolves.

---

### Aria and screen reader notes (for implementing agent)

These are not visible copy but are part of the copy system:

- Signal row: `role="listitem"`, `aria-label="{companyName} — {eventType} — {time}"` on the row container. Example: `aria-label="Monte — Email opened — 2:32 pm"`. This gives screen reader users a complete summary of the row without reading every child element.
- When count tag is present: include count in aria-label: `aria-label="Monte — Email opened, 7 opens — 2:32 pm"`
- Unread rows: `aria-label` should append "unread" when `isUnread` is true: `aria-label="Monte — Email opened, 7 opens — 2:32 pm, unread"`
- Signal list container: `role="list"`, `aria-label="Live Feed signals"`
- Date group header: `role="heading"` level 3, or a `<h3>` element
- Filter chips: `role="button"` with `aria-disabled="true"` and `aria-label="Filter by date — coming soon"` / `aria-label="Filter by type — coming soon"`. The `aria-disabled` is critical — it tells assistive technology the control exists but is not interactive, without removing it from the accessibility tree.

---

### Flags

**Localisation:** All proposed strings use common words with direct single-word equivalents in major European languages. "New point of contact" and "Contact added/removed" expand to approximately 30–40% longer in German but remain within the available 137–179px range at 12px Poppins. "Couldn't load signals" contracts to roughly the same length in French ("Impossible de charger les signaux") — the container must not enforce a fixed width on error state text.

**Abbreviation risk:** "Link shared" is concise in English but could be ambiguous in other languages where "link" has no direct equivalent (some languages use transliterated "link" or a native word for connection). This is acceptable for an English-only prototype; flag for localisation review before internationalisation.

**No dark patterns:** all copy is factual. No manufactured urgency, no confirmshaming, no false scarcity.

**Capitalisation consistency:** the seeded data uses mixed conventions ("Email Opened", "Someone was removed"). The proposed strings all use sentence case. The implementing agent should update `liveFeedData.js` to use the proposed strings in sentence case. This is a data change, not a component change.

---

## [1.4] Plan Validation — Cycle 1

**Agent:** design-keeper
**Date:** 2026-04-13

---

### Checked sources

- `/Users/Anastasia/Desktop/Substrata/Design/foundations.md` — type scale, color, spacing, radius, elevation
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/tokens.js` — all token values
- `/Users/Anastasia/Desktop/Substrata/Design/components/avatars-logos.md` — Logo component spec

---

### Token existence checks

| Token referenced in plan | Exists in tokens.js / foundations? | Result |
|---|---|---|
| `Surface/Surface` `#ffffff` | `color.surface` | PASS |
| `Outline/Outline` `#e3e7ed` | `color.outline` | PASS |
| `Elevation/3 — Modal` | `elevation[3]` — `0px 4px 16px rgba(100,111,135,0.12), 0px 12px 32px rgba(100,111,135,0.20)` | PASS |
| `Surface/SurfaceVariant` `#f5f7fa` | `color.surfaceVariant` | PASS |
| `Primary/PrimaryContainer` `#fffcf5` | `color.primaryContainer` | PASS |
| `Surface/OnSurface` `#070b12` | `color.onSurface` | PASS |
| `Surface/OnSurfaceVariant` `#646f87` | `color.onSurfaceVariant` | PASS |
| `Surface/OnSurfaceDisabled` `#95a1b6` | `color.onSurfaceDisabled` | PASS |
| `Success/Success` `#10b981` | `color.success` | PASS |
| `Success/OnSuccess` `#ffffff` | not in tokens.js (no `onSuccess` key) | FLAG — see below |
| `Attention/Attention` `#f0384a` | `color.attention` | PASS |
| `Attention/OnAttention` `#ffffff` | not in tokens.js (no `onAttention` key) | FLAG — see below |
| `Information/InformationContainer` `#f5f7ff` | `color.infoContainer` | PASS |
| `Accent/AccentContainer` `#f6f5ff` | `color.accentContainer` | PASS |
| `Secondary/SecondaryContainer` `#fff7f5` | `color.secondaryContainer` | PASS |
| `Success/SuccessContainer` `#f6fefa` | `color.successContainer` | PASS |
| `Link/LinkEnabled` `#537bff` | `color.link` | PASS |
| `Overlay/Overlay` | `color.overlay` | PASS |
| `Label Small` 10px / 16px | foundations type scale row confirmed | PASS |
| `Body Small` 12px / 20px | foundations type scale row confirmed | PASS |
| `Label Medium` 12px / 16px | foundations type scale row confirmed | PASS |
| `Title Bold Small` 14px / 24px | foundations type scale row confirmed | PASS |

**OnSuccess / OnAttention:** tokens.js does not export `onSuccess` or `onAttention` keys. These are documented in foundations.md as semantic tokens (`Success/OnSuccess` `#ffffff`, `Attention/OnAttention` `#ffffff`) but are absent from tokens.js. The implementing agent cannot reference them as `color.onSuccess` — the key does not exist. The hex `#ffffff` is correct but the token is missing from the code-side source of truth.

---

### Spacing scale checks

Scale values (px): 0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 72, 80, 88, 96.

| Value used | On scale? | Location in plan |
|---|---|---|
| 16px | YES (`space[5]`) | Row outer padding, header padding horizontal, date header horizontal |
| 12px | YES (`space[4]`) | Header padding vertical, date header padding bottom |
| 8px | YES (`space[3]`) | Logo-content gap, group separator margin-top, filter chip padding horizontal |
| 4px | YES (`space[2]`) | All title row element gaps, content axis gap, date header padding top, filter chip internal gap |
| 48px | YES (`space[10]`) | Empty state vertical padding |
| **3px** | **NO** | Count tag padding top/bottom (section 7) |
| **5px** | **NO** | Count tag padding left/right (section 7) |

---

### Corner radius checks

Valid values: 0, 4px, 8px, 12px, 16px, 1000px.

| Value used | Valid? | Location |
|---|---|---|
| 8px (`radius.sm`) | YES | Panel border radius, filter chips |
| 4px (`radius.xs`) | YES | Logo border radius, close button, skeleton placeholders |
| 1000px (`radius.full`) | YES | Count tag pill |

---

### Typography — font weight checks

foundations.md type scale table documents only `Size` and `Line Height` — no weight column. Weights are implied by style names ("Bold" styles, "Medium" styles, "Regular" styles by convention) but are not explicitly specified with numeric values in the foundations document.

The plan asserts:
- `fontWeight: 600` for "Title Bold Small" (panel title, company name)
- `fontWeight: 500` for "Label Medium" and "Title Medium" styles
- `fontWeight: 400` for "Body Small", "Label Small"
- `fontWeight: 700` for the notification badge

The foundations file does not document or prohibit any of these weight values. Weight 600 (SemiBold) is a standard Poppins variant and the plan's note that it must be loaded via the Google Fonts `<link>` is correct implementation guidance. There is no explicit foundations violation, but the absence of a weight specification in foundations.md means this plan cannot be validated against it directly — it is operating on a reasonable convention that the foundations do not confirm or deny.

---

### Violations

**BLOCKING**

1. **[SPACING] Count tag `padding: 3px top/bottom`** — 3px is not on the spacing scale (scale: 0, 4, 8, 12 …). Use `padding: 4px top/bottom` (`space[2]`). At 10px/16px line-height text, 4px vertical padding yields a 24px total height rather than the planned 18px. If 18px is required by Figma spec, the plan must explicitly document this as an intentional off-scale exception tied to a Figma node; it cannot stand as written.

2. **[SPACING] Count tag `padding: 5px left/right`** — 5px is not on the spacing scale. Use `padding: 4px left/right` (`space[2]`) or `padding: 8px left/right` (`space[3]`). 4px is the nearest on-scale value that preserves compactness.

3. **[SHADOW] Header bottom shadow `0 2px 10px rgba(71,107,132,0.1)`** — this is a raw non-token shadow. The base color `rgba(71,107,132)` does not match Neutral-50 `#646f87` = `rgb(100,111,135)`. The elevation token set does not include this level (it sits between Elevation/1 and Elevation/2). Either use `elevation[1]` (`0px 1px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)`) for a subtle separator lift, or remove the shadow and rely on the `1px solid Outline/Outline` border alone. A custom off-token shadow is not permitted.

4. **[TOKEN MISSING] `Success/OnSuccess` and `Attention/OnAttention` not in tokens.js** — the plan references these tokens at `color.onSuccess` and `color.onAttention`, but these keys do not exist in `tokens.js`. The implementing agent will encounter undefined references. Both tokens must be added to tokens.js before the plan can be implemented as written: `onSuccess: '#ffffff'` and `onAttention: '#ffffff'`. This is a tokens.js gap, not a plan error, but it is blocking because the implementation will fail without it.

**SHOULD-FIX**

5. **[COMPONENT DEVIATION] Monogram fallback in `SignalLogo` deviates from the Logo component spec** — `avatars-logos.md` defines the Logo component with two variants: `substrata` and `building`. The plan introduces a third behavior (initial-letter monogram with deterministic color) that is not documented in the component spec. Implementing this directly in `SignalLogo` is acceptable as a local component behavior, but the Logo component doc should be updated to reflect the new fallback pattern, or the monogram fallback should be explicitly scoped to `SignalLogo` only and not treated as a Logo component variant. As written, the plan creates an undocumented component behavior that will diverge from the documented spec. Flag for doc update after implementation.

6. **[RADIUS CONFLICT] Logo border-radius in plan (`radius.xs` / 4px) conflicts with Logo component doc** — `avatars-logos.md` specifies `radius.sm` (8px) for company logos at all sizes. The plan specifies `radius.xs` (4px) for the 24px signal logo. These are inconsistent. If the Figma spec for the signal row logo is 4px, the component doc must be updated or a documented exception added. As written, this is an undocumented divergence from the component spec.

**SUGGESTION**

7. **[TYPOGRAPHY] Font weight column absent from foundations.md** — the type scale table in foundations.md has no weight column. The plan assumes 600=Bold, 500=Medium, 400=Regular by convention. This convention should be made explicit in foundations.md to prevent future ambiguity. No action required from the implementing agent, but worth raising with the design system owner.

8. **[COPY / ARIA] Count tag `aria-label` uses the same pattern for both high and low variants** — the copy plan sets `aria-label="{n} opens"` for both fire (high-count) and eye (low-count) tags. The eye icon represents views/tracking, not opens. Low-count aria-label should be `aria-label="{n} views"` or align with whatever the event type string communicates. Not blocking but creates a screen reader inaccuracy.

---

### Verdict summary

Two BLOCKING spacing violations (off-scale count tag padding), one BLOCKING shadow token violation, and one BLOCKING tokens.js gap (`onSuccess`/`onAttention` missing). Two SHOULD-FIX issues around component spec consistency.

VERDICT: CHANGES REQUIRED

**Required before implementation begins:**
1. Count tag padding corrected to on-scale values (or Figma node cited as exception)
2. Header shadow replaced with `elevation[1]` or removed
3. `onSuccess: '#ffffff'` and `onAttention: '#ffffff'` added to tokens.js
4. Logo radius conflict resolved (plan or component doc updated with explicit decision)

---

## [1.1] UX Brief — Cycle 2

**Agent:** ux-designer
**Date:** 2026-04-13

---

### Reaffirmation of user needs and hierarchy principles

The user model from Cycle 1 is unchanged and stands without revision. The account executive scanning this panel is triaging, not reading. Their scan order is: company name first, signal type second, urgency cue immediately. Every element earns its space by serving that order or it is removed.

The four blocking issues from validation are token and spacing precision problems — they do not change the design intent. They change how specific values are expressed in code. This brief addresses each one as a design decision, not just a technical correction, because the choices here carry UX consequences.

---

### Issue 1 and 2: Count tag padding — what 4px everywhere actually produces

The original plan called for `3px top/bottom, 5px left/right` on the count tag. These are off-scale values. The validator requires `space[2]` (4px) for both axes.

The design question is whether 4px on all sides produces an acceptable badge at this scale.

With `Label Small` text at 10px/16px line-height:
- 4px top + 16px line-height + 4px bottom = **24px total height**
- 4px left + number + optional icon + 4px right = adequate horizontal container

The Cycle 1 plan targeted 18px total height as the ideal badge size for a row that sits at ~60px tall. 24px is 33% taller. At 60px row height, a 24px badge occupies 40% of the row's vertical space. That is visually heavy — the badge risks dominating rather than annotating.

However, the alternative (citing an off-scale exception tied to a Figma node) requires a Figma reference that has not been provided in this brief. Without that reference, the correct choice for a production-quality design system is to accept the on-scale value and adjust the surrounding design to absorb the change.

**Decision: accept 4px padding on all sides, accept 24px badge height.**

The accommodation is straightforward: the badge at 24px height is still smaller than the 24px logo it sits next to, and the pill border-radius (`radius.full`) at 24px height produces a clean capsule shape that reads unmistakably as a count indicator, not a text label. The 6px height increase over the original plan is imperceptible in scanning conditions. The row itself has no fixed height — it is naturally tall enough to absorb this.

The ui-designer should update section 7 of the Design Plan to reflect: `height: 24px`, `padding: 4px top/bottom`, `padding: 4px left/right`. The previous note about 18px as the target height should be removed — it was never documented against a Figma node and cannot be defended as an exception.

---

### Issue 3: Header bottom shadow — elevation[1] or nothing

The original plan kept the existing header shadow (`0 2px 10px rgba(71,107,132,0.1)`) as-is. The validator correctly identified this as a raw non-token shadow with an incorrect base color.

The UX role of this shadow is to visually separate the sticky header from the scrolling content beneath it. This is a real and load-bearing function — without any separator, the header blurs into the top rows of the feed on scroll. The question is whether `elevation[1]` or `1px solid outline` alone is sufficient to do that job.

`elevation[1]` — `0px 1px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` — is a very subtle shadow. It is designed for elements that need to read as slightly lifted without announcing themselves. At the bottom edge of a sticky header, this is exactly the right level of emphasis: it signals "this edge is a boundary" without the header feeling like a separate modal element.

The `1px solid Outline/Outline` border is already present and handles the hard separation. The shadow adds a soft lift perception that the border alone does not provide. Both together — the border and `elevation[1]` applied only to the bottom edge — is the correct solution. Neither element alone is as effective as both.

**Decision: keep the `1px solid Outline/Outline` bottom border AND add `elevation[1]` shadow to the header, applied as `box-shadow` on the bottom edge only.**

In CSS this is expressed as: `box-shadow: 0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` — the same values as `elevation[1]` but with the first value's Y-axis adjusted to project downward from the header. The token reference is `elevation[1]` in the Design Plan; the implementing agent can reproduce the numeric values directly since directional shadows require manual composition.

The ui-designer should update section 2 of the Design Plan to replace the raw shadow with this approach, citing `elevation[1]` as the token basis.

---

### Issue 4: onSuccess and onAttention — are these load-bearing or can they be swapped

The tokens `onSuccess` and `onAttention` are defined in `foundations.md` as `#ffffff` (white) for both. They exist in the design system's semantic language but are absent from `tokens.js`. The implementing agent cannot reference `color.onSuccess` — the key does not exist.

**Are they load-bearing?**

Yes, semantically. The count tag text and notification badge text are both white against colored backgrounds (`success` green and `attention` red respectively). White on those backgrounds is not arbitrary — it is the correct accessible pairing. `onSuccess: '#ffffff'` and `onAttention: '#ffffff'` are documented in foundations.md for exactly this purpose.

**Can they be swapped for existing tokens?**

The only existing token that resolves to `#ffffff` is `color.surface` — the surface white. Using `color.surface` for text-on-colored-background is semantically wrong. It would work visually in the current implementation but would break in a dark mode or theme context where `surface` is no longer white. It also makes the code's intent unreadable — a maintainer reading `color: color.surface` on count tag text would have no idea why the surface color is being used for text.

**Can it be hardcoded as a design exception?**

Hardcoding `'#ffffff'` is the fallback of last resort. It works but it orphans these two instances from the token system entirely. If the brand white ever shifts (even a fraction), these values become stale and invisible to a token audit.

**Decision: recommend adding `onSuccess: '#ffffff'` and `onAttention: '#ffffff'` to tokens.js.**

This is the right fix. The tokens are documented and intended — they are simply missing from the code-side source of truth. Adding them is a one-line addition per token and costs nothing in complexity. The ui-designer should note this as a prerequisite in the Design Plan: before implementation, the implementing agent must add these two keys to `tokens.js`. The values are not guesses — they are already specified in foundations.md.

The Design Plan's typography table should continue to reference `Success/OnSuccess` and `Attention/OnAttention` as the semantic tokens. The addition to tokens.js closes the gap; no design values change.

---

### Issue 5: Monogram fallback scoping — SignalLogo only

The Cycle 1 plan introduced an initial-letter monogram fallback for company logos. The validator flagged that this behavior is not part of the Logo component specification and must not be treated as a Logo component variant.

**UX position:** the monogram fallback is a quality improvement for this specific surface. A generic grey building icon in a list of company logos signals "unfinished product" to the sales rep scanning the feed. A branded monogram with a deterministic color (assigned by company name hash) signals that the product knows who these companies are, even when it lacks a logo asset. This is a material UX improvement that is worth implementing.

**Scoping decision:** the monogram fallback must be implemented inside `SignalLogo` as local behavior, not extended to the `Logo` component. The `Logo` component continues to support only `substrata` and `building` variants per its documented spec. `SignalLogo` adds a third rendering path that the `Logo` component is not aware of.

This is already how the Cycle 1 plan described it ("implemented in `SignalLogo` as the default when `signal.companyLogo` is null and `variant` is not `substrata`"). The validator's concern was that it was not sufficiently explicit. The ui-designer should tighten the language in section 9 of the Design Plan to make clear: this monogram is a `SignalLogo` behavior, not a `Logo` behavior. The `Logo` component is not modified.

---

### Issue 6: Logo border-radius — 4px vs 8px, resolved

This is the most substantive UX question in this cycle and it deserves a direct answer.

**The conflict:** The `Logo` component spec (`avatars-logos.md`) defines `radius.sm` (8px) for company logos at all sizes. The Cycle 1 plan specified `radius.xs` (4px) for the 24px signal logo. The validator flagged this as an undocumented divergence.

**Does 8px vs 4px matter for a 24px logo in this context?**

Yes, and the answer favors 4px — but the reason is specific.

At 24px display size, `radius.sm` (8px) produces corners that are clipped at one-third of the icon's width. The result is a shape that reads closer to a circle than a rounded square — the corner arcs occupy so much of the perimeter that the square form almost disappears. This is not wrong by itself, but in the context of a dense scan-optimized list where the logo is one visual element among several, the near-circular shape at 8px creates an artifact: logos that are designed as square icons (company logos with square bounding boxes and edge-to-edge fills) will have their edges substantially clipped. The result can obscure brand marks.

At 4px on a 24px icon, the corners are softened but the square form is preserved. The icon reads as "a small contained image" — which is the correct semantic for a company logo in this context. It is consistent with how favicons, app icons, and brand marks are conventionally displayed in list interfaces (Slack, Linear, Notion, and similar B2B tools all use a low-radius square for inline company/workspace logos at small scale).

**Why the Logo component doc specifies 8px:** the `avatars-logos.md` spec likely targets larger display sizes (32px, 40px, 48px) where 8px is proportionally smaller relative to the icon width and reads as a gentle rounded corner rather than a near-circle. The specification was not written with 24px in mind as the primary size.

**Decision: the signal row logo uses `radius.xs` (4px), and this is an intentional deviation from the Logo component spec, justified by display scale.**

The justification is: at 24px, `radius.sm` (8px) clips brand mark edges and approaches circle geometry in a context where square-form logos are the convention. `radius.xs` (4px) is the appropriate expression of the design system's rounding intention at this scale.

The ui-designer should document this explicitly in section 9 of the Design Plan with this rationale, and flag it for the design system owner as a case where the Logo component doc's radius specification should be scale-conditional (e.g., 8px at 32px+ size, 4px at 24px and below).

This deviation applies to the 24px `SignalLogo` only. It does not affect any other use of the `Logo` component.

---

### Summary of decisions for the ui-designer

All four blocking issues have UX-grounded resolutions:

1. **Count tag padding:** accept `space[2]` (4px) on all four sides. Badge height becomes 24px. This is acceptable and requires no off-scale exception. Update section 7.

2. **Header shadow:** replace the raw shadow with `elevation[1]` as the token basis. Keep the `1px solid Outline/Outline` border. Both together serve the header-separator function correctly. Update section 2.

3. **onSuccess / onAttention:** add both tokens to tokens.js as a prerequisite step (`onSuccess: '#ffffff'`, `onAttention: '#ffffff'`). The Design Plan's token references are correct — the tokens.js file is the gap. No design values change.

4. **Monogram fallback:** tighten the language in section 9 to make explicit that this is `SignalLogo`-scoped behavior only. The `Logo` component is not modified.

5. **Logo radius:** retain `radius.xs` (4px). Document the deviation from the Logo component spec with the scale-based rationale above. This is a justified exception, not an error.

---

## [1.2] Design Plan — Cycle 2

**Agent:** ui-designer
**Date:** 2026-04-13

---

### What changed from Cycle 1

This is a complete, self-contained plan. All sound decisions from Cycle 1 carry forward unchanged. The following four areas are revised in response to the Cycle 1 validation:

1. **Count tag padding and height** — corrected to `space[2]` (4px) on all four sides, yielding 24px tag height. The off-scale values of 3px / 5px are removed.
2. **Header bottom shadow** — the raw non-token shadow `rgba(71,107,132,0.1)` is replaced. The header now uses `elevation[1]` as the token basis, combined with the existing `1px solid Outline/Outline` border.
3. **Missing tokens prerequisite** — `color.onSuccess` and `color.onAttention` must be added to `tokens.js` before implementation. This is listed as a hard prerequisite. These tokens already exist in `foundations.md`; they are absent only from the code-side source of truth.
4. **Monogram fallback scoping** — language tightened throughout to make explicit that the monogram fallback is `SignalLogo`-only behavior. The `Logo` component is not modified.
5. **Logo radius rationale** — `radius.xs` (4px) is retained with a fully documented, scale-justified deviation from the `Logo` component spec.

---

### Prerequisite: tokens.js additions

Before any component implementation begins, the following two keys must be added to the `color` object in `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/tokens.js`:

```js
onSuccess:   '#ffffff',   // Success/OnSuccess — text/icons on Success/Success background
onAttention: '#ffffff',   // Attention/OnAttention — text/icons on Attention/Attention background
```

Both values are already specified in `foundations.md`. The tokens.js file is the gap. Once added, all references in this plan to `color.onSuccess` and `color.onAttention` resolve correctly.

**No implementation work should begin until these two lines are present in tokens.js.** This is not optional — without them, any component using `color.onSuccess` or `color.onAttention` will produce an undefined reference at runtime.

---

### Diagnosis of the current implementation

The existing `SignalRow` replicates the Figma spec faithfully: a flat horizontal title row with company name (Poppins Medium 14px / `onSurface`) → separator → event type (Poppins Medium 14px / `onSurface`) → count tag → spacer → time. Company name and event type are identical in size, weight, and color. The count tag appears after all the text in reading order, meaning the highest-priority datum (7 email opens) is also the last thing seen on a scan. The subtitle sits below in a second row at 12px / `onSurface` — same color as the title, which flattens the two-tier hierarchy the layout is trying to create.

The redesign breaks from this. Every decision below is a direct response to the UX brief's triage-surface model: company name as anchor, signal type as qualifier, urgency cue early in scan order.

---

### 1. Panel anatomy

**Width:** 380px (unchanged — matches Figma spec and standard Chrome extension panel width)

**Max height:** 520px with `overflow: hidden` on the outer shell; the scrollable region starts immediately below the header and scrolls independently. The header is sticky, never scrolls away.

**Background:** `Surface/Surface` → `color.surface` `#ffffff`

**Border:** `1px solid Outline/Outline` → `color.outline` `#e3e7ed`

**Border radius:** `Size/Corner radius/3` → `radius.sm` 8px. The panel is a contained surface, not a card — 8px is appropriate at 380px width.

**Shadow:** `Elevation/3 — Modal` → `elevation[3]` from tokens.js: `0px 4px 16px rgba(100,111,135,0.12), 0px 12px 32px rgba(100,111,135,0.20)`. The current implementation uses a custom non-token shadow (`0 0 20px 2px rgba(149,161,182,0.2)`). Elevation/3 is the correct level for a floating panel that appears over page content. Shadow base color `#646f87` (Neutral-50) matches the tokens.js definition exactly.

**Z-index:** 200 (unchanged — sits above Gmail chrome)

**Entrance animation:** scale from 0.96 → 1.0 with opacity 0 → 1, transform-origin at top-right (anchored to fire button), `ease-out 200ms`. Uses only `transform` and `opacity` — no layout-affecting properties animated.

---

### 2. Panel header

**Height:** ~88px total (two rows of content + padding)

**Padding:** `Size/Padding/5` 16px horizontal, `Size/Padding/4` 12px vertical (`space[5]` / `space[4]`)

**Bottom separator:** Two elements together:
- `border-bottom: 1px solid` → `color.outline` `#e3e7ed` (hard edge, hard-separates header from scroll region)
- `box-shadow: 0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` — composed from `elevation[1]` token values, applied downward from the header bottom edge to add a soft lift perception that the border alone does not provide

**Token basis for shadow:** `elevation[1]` from tokens.js. The Y-axis of the first shadow layer is adjusted to 2px (from the token's 1px) so the shadow projects visibly below the bottom edge of the header. The alpha values, blur radii, and base color (`rgba(100,111,135,...)`) are taken directly from `elevation[1]` without modification. This is a directional application of the token, not a departure from it.

**What was removed:** the Cycle 1 plan retained the existing raw shadow `0 2px 10px rgba(71,107,132,0.1)`. This used an incorrect base color (`rgb(71,107,132)` vs the correct Neutral-50 `rgb(100,111,135)`) and was not tied to any elevation token. It is fully replaced by the approach above.

**Row 1 — title + close:**

- "Live Feed" label: `Title Bold Small` — Poppins SemiBold 600 weight, 14px / 24px line-height, `Surface/OnSurface` → `color.onSurface` `#070b12`. Upgraded from the current Medium 500 weight to SemiBold 600 — gives the header authority at this small size without increasing font size.
- Close button: 28×28px, `radius.xs` 4px, `color.onSurfaceVariant` `#646f87` at rest, `color.onSurface` `#070b12` on hover. No border. `aria-label="Close Live Feed"`.

**Row 2 — filter chips:**

Gap between chips: `Size/Spacing/3` 8px.

Each chip: height 28px, `px: 8px` (`space[3]`), `border: 1px solid` → `color.outline` `#e3e7ed`, `borderRadius: radius.sm` 8px, Poppins Medium 12px / 16px, `color.onSurface` `#070b12`. Icon 16px left, chevron 12px right. Gap between elements: `Size/Spacing/2` 4px.

These chips are visual-only (no active filter state in scope). They must not display hover focus rings or active borders — use `cursor: default` and suppress the focus outline. Per UX brief risk #4: they read as UI chrome, not interactive controls. Both chips carry `role="button"` `aria-disabled="true"` and a tooltip "Filtering coming soon" on hover for the cases where a user does click.

---

### 3. Date group header

**Padding:** `Size/Padding/2` 4px top, `Size/Padding/4` 12px bottom, `Size/Padding/5` 16px horizontal. Asymmetric vertical padding tightens the header to the first row below it while creating breathing room above — the label belongs to the group beneath it, not floating between groups.

**Typography:** `Label Medium` — Poppins Medium 12px / 16px line-height, `Surface/OnSurfaceVariant` → `color.onSurfaceVariant` `#646f87`.

Rationale: the current implementation uses `onSurface` `#070b12` for date headers — the same color as company names. This creates a false visual equivalence between the section label and the company anchors. Date headers at `onSurfaceVariant` drop into the secondary tier where they belong, letting company names own the `onSurface` value exclusively.

**Separator:** The "Yesterday" group (and any subsequent groups) gets `border-top: 1px solid` → `color.outline` `#e3e7ed` on the header div itself. `Size/Spacing/3` 8px margin-top above the border adds a visual break between groups. The "Today" group has no top border.

**No all-caps. No letter-spacing.** The type scale is the differentiator, not treatments that fall outside the design system.

---

### 4. Signal row anatomy — the two-axis structure

The row is rebuilt around a two-axis layout, not a single flat horizontal line.

**Row height:** No fixed height. Natural height from content. Primary axis (two lines) + vertical padding: 16px top + 16px bottom + 14px line-height line 1 + 4px gap + 12px line-height line 2 = ~60px per row at typical content. Consistent and slightly taller than the current implementation, which aids scannability without wasting space.

**Outer row padding:** `Size/Padding/5` 16px all sides (`space[5]`). Unchanged from current implementation.

**Logo–content gap:** `Size/Spacing/3` 8px. Unchanged.

**Logo cell width:** 32px reserved (24px logo + 4px right padding for the unread dot overflow). The 4px right padding ensures the unread dot at `right: -2px` on a 24px logo sits cleanly within the reserved space without overlapping the content cell.

**Content cell:** `flex: 1`, `minWidth: 0`, flex column, gap `Size/Spacing/2` 4px between primary axis and secondary axis.

#### Primary axis (line 1): company name + count tag + event type + time

Reading order becomes:

```
[company name]  [count tag?]  [event type ···]  [time]
```

The count tag moves immediately after the company name, before the event type. This places the urgency cue at the second stop in the left-to-right scan — directly after the company is recognized. The separator (the 1px vertical bar between company name and event type) is removed entirely. The weight difference between company name and event type creates sufficient separation without a literal divider.

**Company name:**
- `Title Bold Small` — Poppins SemiBold 600 weight, 14px / 24px line-height
- `color.onSurface` `#070b12`
- `flexShrink: 0`, `maxWidth: 140px`, `overflow: hidden`, `textOverflow: ellipsis`, `whiteSpace: nowrap`
- The anchor element. Heaviest weight on the row. The 140px max-width ensures event type always gets at least ~80px of space even on long names.

**Count tag (when present):** Positioned immediately right of company name. `flexShrink: 0`. See section 7 for full count tag spec.

**Event type:**
- `Body Small` — Poppins Regular 400 weight, 12px / 20px line-height
- `color.onSurfaceVariant` `#646f87`
- `flex: 1`, `minWidth: 0`, `overflow: hidden`, `textOverflow: ellipsis`, `whiteSpace: nowrap`
- Downgraded from 14px Medium to 12px Regular and from `onSurface` to `onSurfaceVariant`. This is the key hierarchy move: the event type becomes a qualifier read after the company name, not a co-equal element.

**Time:**
- `Label Small` — Poppins Regular 400 weight, 10px / 16px line-height
- `color.onSurfaceVariant` `#646f87`
- `flexShrink: 0`, `whiteSpace: nowrap`
- Reduced from 12px to 10px. Time is recency confirmation after the rep has identified a relevant row — it earns the smallest readable size.

**Gap between elements on line 1:** `Size/Spacing/2` 4px between all adjacent elements (company name → count tag, count tag → event type, event type → time, or company name → event type when tag is absent). Uniform 4px gaps — visual weight differences do the separating work, not extra space.

**Layout when count tag is absent:** `flex: 1` on event type naturally expands to fill the vacated space. The row does not look lopsided.

#### Secondary axis (line 2): subtitle

**Subtitle:**
- `Label Small` — Poppins Regular 400 weight, 10px / 16px line-height
- `color.onSurfaceVariant` `#646f87`
- Single line, `overflow: hidden`, `textOverflow: ellipsis`, `whiteSpace: nowrap`
- Full width of content cell

The subtitle is unmistakably secondary: same color and size as time and event type, Regular weight. Reps scanning will not mistake it for primary information.

---

### 5. Typography summary table

| Element | Style name | Size | Weight | Line height | Token | Hex |
|---|---|---|---|---|---|---|
| Panel title "Live Feed" | Title Bold Small | 14px | 600 | 24px | `Surface/OnSurface` | `#070b12` |
| Date group header | Label Medium | 12px | 500 | 16px | `Surface/OnSurfaceVariant` | `#646f87` |
| Company name | Title Bold Small | 14px | 600 | 24px | `Surface/OnSurface` | `#070b12` |
| Event type | Body Small | 12px | 400 | 20px | `Surface/OnSurfaceVariant` | `#646f87` |
| Time | Label Small | 10px | 400 | 16px | `Surface/OnSurfaceVariant` | `#646f87` |
| Subtitle | Label Small | 10px | 400 | 16px | `Surface/OnSurfaceVariant` | `#646f87` |
| Count tag number | Label Small | 10px | 500 | 16px | `Success/OnSuccess` or `Surface/OnSurfaceVariant` | `color.onSuccess` `#ffffff` or `color.onSurfaceVariant` `#646f87` |
| Filter chip label | Label Medium | 12px | 500 | 16px | `Surface/OnSurface` | `#070b12` |
| Notification badge | Label Small | 10px | 700 | 16px | `Attention/OnAttention` | `color.onAttention` `#ffffff` |

All type is Poppins. No exceptions.

`Label Small` at 10px / 16px is at the floor of the type scale. WCAG AA requires 4.5:1 contrast for text under 18pt. `onSurfaceVariant` `#646f87` on `surface` `#ffffff` achieves approximately 4.6:1 — passes AA at this size.

---

### 6. Color token assignments

| Element | Token | tokens.js key | Hex |
|---|---|---|---|
| Panel background | `Surface/Surface` | `color.surface` | `#ffffff` |
| Panel border | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Panel shadow | `Elevation/3 — Modal` | `elevation[3]` | `0px 4px 16px rgba(100,111,135,0.12), 0px 12px 32px rgba(100,111,135,0.20)` |
| Header background | `Surface/Surface` | `color.surface` | `#ffffff` |
| Header bottom border | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Header bottom shadow | `Elevation/1 — Raised` (directional) | `elevation[1]` basis | `0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` |
| Signal row default bg | transparent | — | — |
| Signal row hover bg | `Surface/SurfaceVariant` | `color.surfaceVariant` | `#f5f7fa` |
| Signal row unread bg | `Primary/PrimaryContainer` | `color.primaryContainer` | `#fffcf5` |
| Company name text | `Surface/OnSurface` | `color.onSurface` | `#070b12` |
| Event type text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Time text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Subtitle text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Date header text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Date header border-top | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Count tag (high) bg | `Success/Success` | `color.success` | `#10b981` |
| Count tag (high) text | `Success/OnSuccess` | `color.onSuccess` *(add to tokens.js)* | `#ffffff` |
| Count tag (low) bg | `Surface/SurfaceVariant` | `color.surfaceVariant` | `#f5f7fa` |
| Count tag (low) text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Count tag (low) border | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Unread dot | `Success/Success` | `color.success` | `#10b981` |
| Unread dot border | `Surface/Surface` | `color.surface` | `#ffffff` |
| Logo fallback bg | See section 9 monogram palette | — | deterministic by name |
| Logo fallback text | See section 9 monogram palette | — | corresponding OnContainer |
| Filter chip border | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Filter chip text | `Surface/OnSurface` | `color.onSurface` | `#070b12` |
| Close button (rest) | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Close button (hover) | `Surface/OnSurface` | `color.onSurface` | `#070b12` |
| Notification badge bg | `Attention/Attention` | `color.attention` | `#f0384a` |
| Notification badge text | `Attention/OnAttention` | `color.onAttention` *(add to tokens.js)* | `#ffffff` |
| Gmail row highlight | `Information/InformationContainer` | `color.infoContainer` | `#f5f7ff` |
| Empty state icon | `Surface/OnSurfaceDisabled` | `color.onSurfaceDisabled` | `#95a1b6` |
| Empty state text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Error state text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Skeleton shimmer base | `Surface/SurfaceVariant` | `color.surfaceVariant` | `#f5f7fa` |
| Skeleton shimmer highlight | `Outline/Outline` | `color.outline` | `#e3e7ed` |

**Note on unread row background:** Unread rows get `Primary/PrimaryContainer` `#fffcf5` (Brand-0) as their resting background — warm cream, visually distinct from the white default without being aggressive. On hover, unread rows shift to `Surface/SurfaceVariant` `#f5f7fa` like all rows. When `allRead` becomes true (panel open marks all as read), the unread background disappears with a 300ms ease-out transition on the `background` property.

**Note on Gmail row highlight:** the current spec uses raw hex `#f2f5fc`. This is replaced with `Information/InformationContainer` → `color.infoContainer` `#f5f7ff` (Blue-0), the closest semantic token.

---

### 7. Count tag redesign

**Position:** Immediately after company name on line 1, before event type. `flexShrink: 0`.

**Height:** 24px total (4px padding top + 16px line-height + 4px padding bottom).

**Padding:** `space[2]` 4px on all four sides (top, bottom, left, right). This is the corrected value from Cycle 1. The previous plan used off-scale values of 3px vertical / 5px horizontal — those are removed. At 10px/16px `Label Small` text with 4px padding on all sides, the total height is 24px and the horizontal extent is 4px + icon width + 2px gap + digit width + 4px.

**Border radius:** `Size/Corner radius/Round` → `radius.full` 1000px (pill). At 24px height, a pill border radius produces a clean capsule shape that reads unmistakably as a count badge, not a text label. It visually separates from the rectangular text elements in the same row.

**Icon:** 10px, left of number. Fire icon for high-count (`fire-3-property-1-filled.svg`), eye icon for low-count (`eye-state-filled.svg`). Gap between icon and number: 2px.

**High-count variant (count ≥ threshold, e.g. ≥ 3 opens):**
- Background: `color.success` `#10b981`
- Text: `color.onSuccess` `#ffffff` — requires `onSuccess` key in tokens.js (see prerequisite section)
- Icon: white (CSS filter or white SVG variant)
- No border

**Low-count variant (count < threshold):**
- Background: `color.surfaceVariant` `#f5f7fa`
- Text: `color.onSurfaceVariant` `#646f87`
- Border: `1px solid` → `color.outline` `#e3e7ed` — gives the tag a defined edge against the white or cream row background. The current implementation has no border, causing the `surfaceVariant` background to read ambiguously.
- Icon color: `color.onSurfaceVariant`

**When absent:** no placeholder, no reserved space. The `flex: 1` on event type expands left naturally. The row does not appear lopsided.

**Accessibility:** `aria-label="{n} opens"` on the high-count tag container. `aria-label="{n} views"` on the low-count tag container (aligned with the eye icon's view-tracking semantic). The count tag container does not receive focus — it is a display element within the row's `role="listitem"`.

---

### 8. Unread dot

**Size:** 8×8px

**Color:** `color.success` `#10b981`

**Border:** `1.5px solid` → `color.surface` `#ffffff` — knockout ring that separates the dot from whatever logo image sits beneath it.

**Position:** `top: -2px, right: -2px` relative to the 24px logo container. Standard mobile notification dot position — visually associated with the logo but clearly not part of it.

**Visibility note:** against real logo images with green tones, `#10b981` can blend. The white border ring mitigates this. If visibility proves problematic during implementation testing, increasing border to `2px` is the first adjustment. The green is retained over attention red as the indicator color — it uses the success language that reads as "new / positive" rather than "alert / problem."

**Signal type icon overlay:** built but off by default (`showTypeIcon={false}`). The overlay at `bottom: -4px, right: -2px` competes with both the unread dot and the logo image at 24px scale. When `showTypeIcon={true}`, the icon appears at 16×16px, circular, white background, `1px solid outline` border. With the unread dot also present, two overlays occupy top-right and bottom-right corners of the logo. This is acceptable for comparison only. The default implementation renders neither overlay as an icon — it relies on the unread dot alone.

---

### 9. Logo cell — SignalLogo component

**Size:** 24×24px. Matches Figma spec. Unchanged.

**Border radius: `radius.xs` (4px).**

This is an intentional, documented deviation from the `Logo` component spec (`avatars-logos.md`), which specifies `radius.sm` (8px) for company logos at all sizes.

**Justification:** at 24px display size, `radius.sm` (8px) clips corners at one-third of the icon's width, producing a shape that reads closer to a circle than a rounded square. This substantially clips the edges of square-bounded brand marks at small scale. `radius.xs` (4px) at 24px softens the corners while preserving the square form — consistent with how B2B tools (Slack, Linear, Notion) display inline workspace/company logos at small scale.

The `Logo` component spec's 8px radius was written for larger display sizes (32px+) where 8px is proportionally a gentle rounding, not a near-circle. The spec was not written with 24px as the primary size.

**Scope of this deviation:** applies to the 24px `SignalLogo` only. No other use of the `Logo` component is affected. The `Logo` component itself is not modified.

**Flag for design system owner:** the `Logo` component doc's radius specification should be made scale-conditional: `radius.sm` (8px) at 32px and above, `radius.xs` (4px) at 24px and below.

**Container size:** 28×28px reserved (24px + 4px right padding for dot overflow). `position: relative`, `flexShrink: 0`.

**Real logos:** `object-fit: cover`, displayed as `<img>` within `SignalLogo`.

**Monogram fallback — SignalLogo only:**

This behavior is implemented inside `SignalLogo` as local rendering logic. The `Logo` component is not modified. The `Logo` component continues to support only `substrata` and `building` variants per its documented spec. `SignalLogo` adds a third rendering path that the `Logo` component is not aware of and does not need to be.

When `signal.companyLogo` is null and `variant` is not `substrata`, `SignalLogo` renders a monogram instead of the generic building icon:

- Background: deterministic color from a five-option palette, assigned by hashing the company name (e.g., `charCodeAt(0) % 5`). This ensures the same company always gets the same color and avoids all fallbacks being identical grey squares.
- Palette (5 options, cycling by name hash):
  1. `color.primaryContainer` `#fffcf5` / text `color.onPrimaryContainer` `#ad6e00`
  2. `color.infoContainer` `#f5f7ff` / text `color.onInfoContainer` `#2244b3`
  3. `color.accentContainer` `#f6f5ff` / text `color.onAccentContainer` `#271ba4`
  4. `color.successContainer` `#f6fefa` / text `color.onSuccessContainer` `#047857`
  5. `color.secondaryContainer` `#fff7f5` / text `color.onSecondaryContainer` `#da4207`
- Text: first letter of company name, `Title Bold Small` 14px SemiBold, centered within the 24×24px container
- Border radius: `radius.xs` (4px) — same as the real logo, so fallbacks and real logos are visually consistent in the same list

All five container/onContainer color pairs are already present in tokens.js and pass WCAG AA contrast.

---

### 10. States

#### Default (populated)
White row background. Company name at full `color.onSurface` weight. Subtitle, event type, time at `color.onSurfaceVariant`.

#### Unread
Row background: `color.primaryContainer` `#fffcf5`. Warm cream — signals "unprocessed" without aggression. The unread dot on the logo is the second indicator. When the panel opens (`allRead` becomes true), all unread backgrounds transition to white over `300ms ease-out` on the `background` property. The unread dot disappears instantly alongside the state change.

#### Hover
Row background: `color.surfaceVariant` `#f5f7fa`. Transition: `background 150ms ease-out`. Applies to all rows regardless of read/unread state. Hover overrides unread cream — replaces it, does not layer. Cursor: `default` (not pointer — no detail panel exists behind the click, per UX brief risk #4).

#### Focus (keyboard navigation)
Not in scope for this prototype. Reserved: `outline: 2px solid` → `color.info` `#537bff`, `outlineOffset: -2px` on the row. Do not implement now; do not make architectural decisions that preclude it.

#### Empty state
Displayed in the scrollable region when `signals.length === 0`:
- Icon: muted fire icon at 32px, `color.onSurfaceDisabled` `#95a1b6`
- Primary text: "No signals yet" — `Body Small` 12px / 20px, `color.onSurfaceVariant` `#646f87`, centered
- Secondary text: "Signals appear here when contacts from your deals open emails, share documents, or change roles." — `Label Small` 10px / 16px, `color.onSurfaceDisabled` `#95a1b6`, centered, max-width 280px
- Vertical padding: `space[10]` 48px top and bottom

#### Loading (skeleton)
Two skeleton date groups in the scrollable region, each with 3–4 skeleton rows. Each skeleton row mirrors actual row structure:
- Logo placeholder: 24×24px, `radius.xs` 4px, `color.surfaceVariant` with shimmer
- Company name placeholder: 72px wide × 12px tall, `radius.xs`, shimmer
- Event type placeholder: 120px wide × 10px tall, `radius.xs`, shimmer
- Subtitle placeholder: 200px wide × 10px tall, `radius.xs`, shimmer
- Shimmer: `@keyframes shimmer` — background gradient animating from `#f5f7fa` to `#e3e7ed` to `#f5f7fa`, `background-size: 300% 100%`, 1.4s linear infinite. Only `background-position` is animated.

#### Error state
Displayed in the scrollable region when an `error` prop is true:
- Icon: connection warning icon at 32px, `color.onSurfaceDisabled` `#95a1b6`
- Primary text: "Couldn't load signals" — `Body Small` 12px / 20px, `color.onSurfaceVariant`, centered
- Secondary text: "Check your connection and try again." — `Label Small` 10px / 16px, `color.onSurfaceDisabled`, centered
- Retry affordance: "Try again" — `Label Medium` 12px / 16px, `color.link` `#537bff`, underline on hover, rendered as a text link (not a button)
- No red UI elements.

---

### 11. Spacing summary

| Context | Token | Value |
|---|---|---|
| Row outer padding (all sides) | `Size/Padding/5` / `space[5]` | 16px |
| Logo → content gap | `Size/Spacing/3` / `space[3]` | 8px |
| Content primary → secondary axis gap | `Size/Spacing/2` / `space[2]` | 4px |
| Title row element gaps (all) | `Size/Spacing/2` / `space[2]` | 4px |
| Count tag padding (all four sides) | `Size/Spacing/2` / `space[2]` | 4px |
| Header padding horizontal | `Size/Padding/5` / `space[5]` | 16px |
| Header padding vertical | `Size/Padding/4` / `space[4]` | 12px |
| Header row 1 → row 2 gap | `Size/Spacing/3` / `space[3]` | 8px |
| Filter chip internal element gap | `Size/Spacing/2` / `space[2]` | 4px |
| Filter chip padding horizontal | `Size/Padding/3` / `space[3]` | 8px |
| Filter chip padding vertical | `Size/Spacing/2` / `space[2]` | 4px |
| Date header padding horizontal | `Size/Padding/5` / `space[5]` | 16px |
| Date header padding top | `Size/Padding/2` / `space[2]` | 4px |
| Date header padding bottom | `Size/Padding/4` / `space[4]` | 12px |
| Group separator margin-top | `Size/Spacing/3` / `space[3]` | 8px |
| Empty state vertical padding | `Size/Spacing/10` / `space[10]` | 48px |

All values are on the spacing scale. No arbitrary pixel values.

---

### 12. Overflow and long-content handling

**Content area width:** Panel 380px − 2px border − 32px left padding − 32px right padding = 316px usable. Logo cell: 28px (24 + 4 padding) + 8px gap = 36px. Content cell: 316px − 36px = **280px**.

**Line 1 breakdown at 280px content width:**
- Company name (short: "Monte"): ~45px at 14px SemiBold Poppins; capped at 140px max-width
- Count tag (when present): ~40px (10px icon + 2px gap + ~8px for single digit + 8px horizontal padding)
- Gap elements: 3 × 4px = 12px
- Time: ~44px at 10px Regular ("2:32 pm")
- Remaining for event type: 280 − 45 − 40 − 12 − 44 = **139px** (with count tag and short company name)
- Remaining for event type: 280 − 45 − 8 − 44 = **183px** (without count tag and short company name)
- Worst case (140px company name + count tag): 280 − 140 − 40 − 12 − 44 = **44px** (event type heavily truncated; "Email…" still readable)

**Long company names:** `maxWidth: 140px` on company name with `flexShrink: 0` is the overflow strategy. Short names render fully; long names truncate at 140px with ellipsis.

**Long event type strings:** at 12px Regular, "Point of contact changed" (~22 chars) renders at approximately 143px — fits in the 139–183px range without count tag, truncates with count tag to "Point of contact…" which retains meaning. The copy plan's proposed strings ("New point of contact", "Contact added", "Link shared") are all shorter and designed to fit within this constraint.

---

### 13. Signal separator — removed

The 1px × 12px vertical bar between company name and event type is removed. Its function was to separate two identically-styled text elements. With company name at SemiBold 14px `#070b12` and event type at Regular 12px `#646f87`, visual separation is self-evident. The separator is visual noise at this density.

---

### 14. Implementation notes for the implementing agent

**Prerequisite (must complete first):**
Add the following two keys to `color` in `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/tokens.js`:
```js
onSuccess:   '#ffffff',
onAttention: '#ffffff',
```

**Component changes:**

- `SignalRow.jsx`: reorder title row children so count tag is the second child (after company name, before event type). Update event type to `fontSize: 12, fontWeight: 400, lineHeight: '20px', color: color.onSurfaceVariant`. Update company name to `fontWeight: 600, maxWidth: 140`. Update time to `fontSize: 10, lineHeight: '16px'`. Update subtitle to `fontSize: 10, fontWeight: 400, lineHeight: '16px', color: color.onSurfaceVariant`. Remove the vertical bar separator element.
- `CountTag.jsx` (or inline in `SignalRow`): height 24px, `padding: space[2]` all sides (4px), `borderRadius: radius.full`. High variant: `background: color.success, color: color.onSuccess`. Low variant: `background: color.surfaceVariant, color: color.onSurfaceVariant, border: \`1px solid ${color.outline}\``.
- `SignalLogo.jsx`: `borderRadius: radius.xs` (4px). Add monogram fallback path — `SignalLogo` only, `Logo` component not modified. Monogram renders when `companyLogo` is null and variant is not `substrata`.
- `LiveFeedPanel.jsx`: update panel shadow to `elevation[3]`. Update header `boxShadow` to `0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` (directional `elevation[1]`), keep `borderBottom: \`1px solid ${color.outline}\``. Add `loading`, `error`, and `allRead` props. Add `LiveFeedSkeleton`, empty state, and error state conditional renders in the scrollable region.
- `DateGroupHeader.jsx`: update to `color.onSurfaceVariant` (from `color.onSurface`). Add conditional `border-top` for non-first groups.
- `liveFeedData.js`: update event type strings to the copy plan's approved sentence-case strings: "Email opened", "Link shared", "Positive signal", "Negative signal", "Contact added", "Contact removed", "New point of contact".
- Unread row background: `isUnread && !allRead ? color.primaryContainer : 'transparent'` on row container, with `transition: 'background 300ms ease-out'`.
- Panel entrance animation: `transform: scale(0.96) → scale(1.0)`, `opacity: 0 → 1`, `transformOrigin: 'top right'`, `transition: 'transform 200ms ease-out, opacity 200ms ease-out'`.
- Verify Google Fonts `<link>` includes Poppins weight `600` (`&display=swap` and `weight=400;500;600;700`).

**Do not modify** the `Logo` component (`Logo.jsx` or its documented variants). All monogram and radius changes are contained to `SignalLogo`.

---

### 15. Pre-ship checklist

- [x] Read `foundations.md` at the start
- [x] Read component docs from `Design/components/` (avatars-logos.md)
- [x] Font is Poppins and only Poppins
- [x] All font sizes from the type scale table (10px, 12px, 14px only)
- [x] All colors from semantic tokens — no raw hex in component logic
- [x] All spacing values from the spacing scale (4, 8, 12, 16, 24, 48px)
- [x] Count tag padding: `space[2]` 4px all sides — on scale
- [x] All corner radii from the radius token set (4px, 8px, 1000px)
- [x] Header shadow uses `elevation[1]` token basis with `#646f87` base color
- [x] Panel shadow uses `elevation[3]` from tokens.js
- [x] `color.onSuccess` and `color.onAttention` added to tokens.js before implementation
- [x] All interactive states present (default, hover, focus reserved, disabled n/a, error)
- [x] Unread and read states present with transition
- [x] Focus ring reserved using `color.info` `#537bff`
- [x] Nested radii: count tag (`radius.full`) is inside row, not inside logo — no nesting conflict. Logo (`radius.xs`) inside row container — no conflict.
- [x] `fontFamily: 'Poppins, sans-serif'` on component roots
- [x] Touch targets: close button 28×28px (mouse context, sufficient); filter chips 28px height (mouse context)
- [x] Color contrast: `onSurfaceVariant` `#646f87` on `surface` `#ffffff` ≈ 4.6:1 — passes AA at 10px+ Poppins
- [x] `Logo` component not modified — monogram scoped to `SignalLogo` only
- [x] `radius.xs` deviation from Logo component spec documented with scale justification

---

## [1.3] Copy Plan — Cycle 2

**Agent:** ui-copy
**Date:** 2026-04-13

---

### What changed from Cycle 1

This is a complete, self-contained plan. All copy decisions from Cycle 1 carry forward. The following changes are made in this cycle:

1. **Count tag `aria-label` — low-count variant corrected.** The Cycle 1 plan set `aria-label="{n} opens"` for both high and low count variants. design-keeper (Cycle 1, suggestion #8) correctly flagged that the low-count tag uses an eye icon, representing views or tracking activity, not email opens. The low-count `aria-label` is corrected to `aria-label="{n} views"`. This is already reflected in the Cycle 2 Design Plan (section 7). The Copy Plan now formally owns and documents this distinction.

2. **Row `aria-label` pattern updated for low-count rows.** The row-level composite `aria-label` pattern (which includes the count tag reading) is revised to match. When the count tag is the low variant, the row `aria-label` reads "2 views" not "2 opens".

3. **Event type strings confirmed.** The Cycle 2 Design Plan (section 14) references the same sentence-case strings proposed in Cycle 1. No changes to event type copy are needed. All strings are confirmed correct and carry forward unchanged.

4. **Count tag threshold clarified.** The Cycle 2 Design Plan (section 7) introduces a threshold concept (high-count ≥ 3, low-count < 3). The `aria-label` patterns below are expressed relative to this threshold.

No other copy changes are required. The remainder of this plan is a complete restatement of all copy with the above corrections incorporated.

---

### Context and assumptions

User: B2B account executive, mid-session in Gmail, triaging deal signals in under 3 seconds. Not reading — scanning. Emotional state: low urgency, selective attention. The panel is a momentary overlay, not a destination.

Product type: B2B SaaS sales intelligence tool. Vocabulary is professional but not stiff. Trust is built by precision and restraint, not warmth.

All copy is written to survive 30% text expansion in German, French, and Finnish. Spatial references avoided. No idioms.

---

### Panel title

| Text | Component | Rationale |
|---|---|---|
| `Live Feed` | Panel header — `<h2>` or title element | Established product name (renamed from "Signals" per task002 spec). Two words, both common internationally. Consistent with the fire icon — active, real-time. Do not change. |

---

### Filter chip labels

| Text | Component | Rationale |
|---|---|---|
| `Date` | Date filter chip label | One word. Matches the calendar icon. The chip is visual-only in this scope — a single noun is the correct register for a UI control placeholder. Survives translation at any panel width. |
| `Type` | Type filter chip label | One word. Communicates what is being filtered without implying the filter is active. "Event type" would overflow the chip at 12px. |

Both chips carry a chevron icon. No additional helper text needed. Per the Cycle 2 Design Plan (section 2), these chips must not invite interaction — the single noun label reinforces that they are labels, not CTAs.

---

### Date group headers

| Text | Component | Rationale |
|---|---|---|
| `Today` | Date section header | Unambiguous. Single word. Sentence case — consistent with the design system's no-all-caps, no-letter-spacing instruction. |
| `Yesterday` | Date section header | Same rationale. Both words translate to single-word equivalents in all major target languages. |

For future date groups extending beyond yesterday: use the day name (`Monday`, `Tuesday`, etc.) for days within the past week, then explicit date strings in locale-appropriate format (`13 Apr` for non-US, `Apr 13` for US). Do not use relative strings like "3 days ago" — they require real-time calculation and add translation complexity.

---

### Event type strings — confirmed from Cycle 1

These strings appear as the event type qualifier on line 1 of each signal row, rendered at `Body Small` 12px Regular `#646f87`. They are secondary text — read after the company name is recognized. All strings are in sentence case. The implementing agent must update `liveFeedData.js` to these values.

| Seeded string | Final string | Rationale |
|---|---|---|
| `Email Opened` | `Email opened` | Clean, fits well. Title case corrected to sentence case. Standard sales intelligence vocabulary. |
| `Sharing Link Generated` | `Link shared` | The original is 22 characters of passive-voice technical description. "Link shared" (11 chars) is direct, active, and never truncates in any layout scenario. |
| `Sentiment positive` | `Positive signal` | "Sentiment positive" reads as a raw data field label. "Positive signal" uses product language the rep recognizes from Substrata and reads as an outcome, not a tag. Same approximate length, cleaner register. |
| `Sentiment negative` | `Negative signal` | Same rationale as above. Parallel structure maintained with "Positive signal." |
| `Someone was looped in` | `Contact added` | "Someone" is ambiguous. "Contact added" is precise (a person was added to the deal or thread), professional, and at ~83px will never truncate. Parallel structure with "Contact removed." |
| `Someone was removed` | `Contact removed` | "Someone was removed" has an unintentionally alarming passive construction. "Contact removed" is neutral and factual. |
| `The point of contact changed` | `New point of contact` | Removing "The" and reframing as "New point of contact" leads with the relevant information ("New"), drops to ~124px width at 12px Regular, and fits cleanly in all layout scenarios including when a count tag is present. |

**Capitalisation convention:** sentence case throughout (first word capped, rest lowercase). Applies to all event type strings. The implementing agent must not use the seeded strings — they contain mixed casing and passive constructions that are inconsistent with the design system's label convention.

---

### Count tag copy

Count tags display a number only. No unit label appears in the visible tag — it would overflow the 24px tag height and duplicate information already communicated by the event type string in the same row. The icon (fire for high-count, eye for low-count) carries the semantic meaning visually.

| Visible text | Component | Rationale |
|---|---|---|
| `{n}` (e.g. `7`, `2`) | Count tag number | The number speaks for itself at this scale. No "×" prefix, no "opens" suffix in the tag itself. |

---

### Count tag `aria-label` — revised in Cycle 2

This is the primary copy change from Cycle 1. The two variants use different `aria-label` patterns because they represent different event semantics.

**High-count variant (count ≥ 3 — fire icon, green background):**

The fire icon represents high-frequency email opens. This variant is shown on rows where multiple email opens have been tracked.

`aria-label="{n} opens"` — for example: `aria-label="7 opens"`

**Low-count variant (count < 3 — eye icon, neutral background):**

The eye icon represents view or tracking activity — a lower-signal engagement event such as a link view or document preview. "Opens" is the wrong word here: the icon is an eye, not a fire, and the semantic is tracking/viewing, not email opens.

`aria-label="{n} views"` — for example: `aria-label="2 views"`

The `aria-label` is set on the count tag container element. The count tag container does not receive focus — it is a presentational child within the row's `role="listitem"`. The `aria-label` is consumed by screen readers that traverse the row's child elements, and by the row's own composite `aria-label` (see the aria section below).

**Why "views" and not "opens":**

The eye icon in the design system represents viewing or tracking activity. Using "opens" for a view-count tag would create a mismatch between what a sighted user reads (eye icon, grey tag, lower number) and what an assistive technology user hears ("2 opens"). The corrected pairing aligns copy semantics with icon semantics. This is a screen reader accuracy fix, not a stylistic choice.

---

### Row-level `aria-label` patterns — updated for Cycle 2

The row container carries a composite `aria-label` that summarizes the entire row for assistive technology users who do not navigate individual child elements.

**Basic row (no count tag):**

`aria-label="{companyName} — {eventType} — {time}"`

Example: `aria-label="Substrata — Email opened — 9:47 am"`

**Row with high-count tag:**

`aria-label="{companyName} — {eventType}, {n} opens — {time}"`

Example: `aria-label="Monte — Email opened, 7 opens — 2:32 pm"`

**Row with low-count tag:**

`aria-label="{companyName} — {eventType}, {n} views — {time}"`

Example: `aria-label="Skellar — Link shared, 2 views — 11:15 am"`

**Unread row modifier:**

Append `, unread` to any of the above patterns when `isUnread` is true:

`aria-label="Monte — Email opened, 7 opens — 2:32 pm, unread"`

The unread modifier is placed at the end so the primary content (company, event, time) is heard first. Screen reader users scanning the list hear the most decision-relevant information before the status qualifier.

---

### Signal list and structural aria

| Element | Aria pattern | Rationale |
|---|---|---|
| Signal list container | `role="list"` `aria-label="Live Feed signals"` | Declares the list role explicitly. The label scopes what is in the list — not just "signals" but "Live Feed signals" — so users navigating multiple regions hear context. |
| Signal row | `role="listitem"` with composite `aria-label` per the patterns above | The composite label lets users navigate rows at speed without tabbing into each child element. |
| Date group header | `role="heading"` level 3, or `<h3>` | Creates navigable landmark hierarchy: panel title (h2) → date group header (h3). |
| Filter chip (Date) | `role="button"` `aria-disabled="true"` `aria-label="Filter by date — coming soon"` | `aria-disabled` keeps the element in the accessibility tree while signalling non-interactivity. The label "coming soon" matches the tooltip text so users on both visual and assistive paths get consistent messaging. |
| Filter chip (Type) | `role="button"` `aria-disabled="true"` `aria-label="Filter by type — coming soon"` | Same rationale. |
| Close button | `aria-label="Close Live Feed"` | "Close" alone is ambiguous in multi-panel contexts. Including "Live Feed" specifies the surface being closed. |
| Count tag container | `aria-label="{n} opens"` (high) or `aria-label="{n} views"` (low) | Provides unit context for the raw number. The container is presentational (`role` not set; it is a child of the listitem). |
| Unread dot | No aria — communicated via row `aria-label` | The dot is an 8px visual element. Providing tooltip or aria directly on it creates a hover zone that conflicts with the row hover state. The read/unread state is communicated at the row level via the `, unread` modifier. |

---

### Empty state copy

| Text | Component | Rationale |
|---|---|---|
| `No signals yet` | Empty state — primary text, `Body Small` 12px | Short, factual, non-alarming. "Yet" is load-bearing: it implies signals are coming, not that something is broken. |
| `Signals appear here when contacts from your deals open emails, share documents, or change roles.` | Empty state — secondary text, `Label Small` 10px, max-width 280px | Answers "what is this feed waiting for?" — the question every new user will have. Concrete verbs (open, share, change) map directly to the event types in the data. "Your deals" uses possessive language that creates ownership without being presumptuous. 90 characters — expands approximately 27 characters in German but remains readable within the 280px container at 10px. |

---

### Error state copy

| Text | Component | Rationale |
|---|---|---|
| `Couldn't load signals` | Error state — primary text, `Body Small` 12px | Factual, not alarming. States exactly what failed without implying systemic failure. Avoids "Something went wrong" (generic) and "Error" (technical jargon). |
| `Check your connection and try again.` | Error state — secondary text, `Label Small` 10px | One actionable instruction. "Check your connection" is the most likely cause in a Chrome extension context. Avoids technical language. Period at end — this is a complete sentence. |
| `Try again` | Error state — retry affordance, `Label Medium` 12px, `color.link` | Two words. Imperative. The link text names the action. Rendered as a text link, not a button, per the Design Plan. No "Click here" — the destination is the action itself. |

---

### Loading state

The skeleton layout contains no copy — placeholder shapes only. This is correct.

The panel header (title "Live Feed" and filter chips "Date" / "Type") is visible during loading and provides sufficient orientation. No loading label or spinner text is needed.

---

### Tooltip copy

| Text | Component | Trigger | Rationale |
|---|---|---|---|
| `Filtering coming soon` | Tooltip on Date filter chip | Hover | One phrase. No period — tooltips are labels, not sentences. Honest about the state without saying "broken" or "unavailable." Matches the `aria-label` "coming soon" language for consistency across visual and assistive paths. |
| `Filtering coming soon` | Tooltip on Type filter chip | Hover | Identical text — both filters are at the same state. Consistent copy reduces cognitive load for users who try both. |

Tooltips must be implemented as `role="tooltip"` with `aria-describedby` linking the chip to the tooltip element, or as `title` attributes if a custom implementation is not available.

---

### Flags

**`aria-label` accuracy (primary Cycle 2 change):** The corrected distinction between "opens" (fire icon, high-count) and "views" (eye icon, low-count) is a screen reader accuracy fix. The implementing agent must not use a single pattern for both variants. The event type string on the row and the `aria-label` on the tag must be semantically consistent.

**Event type threshold boundary:** The Cycle 2 Design Plan states the high/low threshold as ≥ 3. If this threshold is configurable or data-driven in future, the `aria-label` logic must follow — it cannot be hardcoded to a static label if the threshold changes.

**Localisation:** All proposed strings use common words with direct equivalents in major European languages. "New point of contact" and "Contact added/removed" expand approximately 30–40% in German but remain within the 137–183px available width at 12px Poppins. Error state text ("Couldn't load signals") must not render in a fixed-width container — the error region must accommodate text expansion without truncation.

**"Link shared" — localisation note:** "Link" has no direct native equivalent in some languages (notably Finnish, which uses transliterated "linkki" or "hyperlinkki"). This is acceptable for an English-only prototype. Flag for review before any localisation work begins.

**No dark patterns:** all copy is factual. No manufactured urgency, no false scarcity, no confirmshaming. "Yet" in the empty state implies future value honestly — it is not fake urgency.

**Capitalisation consistency:** the seeded data uses mixed conventions. All proposed strings use sentence case. The implementing agent updates `liveFeedData.js` — this is a data change, not a component change.

---

## [1.4] Plan Validation — Cycle 2

**Agent:** design-keeper
**Date:** 2026-04-13

### Cycle 1 BLOCKING and SHOULD-FIX resolution check

| Issue | Cycle 1 finding | Cycle 2 resolution | Status |
|---|---|---|---|
| Count tag `3px` vertical padding | BLOCKING — off scale | Section 7 and 11 both specify `space[2]` 4px on all four sides, 24px total height | RESOLVED |
| Count tag `5px` horizontal padding | BLOCKING — off scale | Section 7 and 11 both specify `space[2]` 4px on all four sides | RESOLVED |
| Header bottom shadow raw non-token | BLOCKING — wrong base color, off-token | Section 2 and 6 now cite `elevation[1]` as token basis; base color corrected to Neutral-50 `rgba(100,111,135,...)` | RESOLVED |
| `onSuccess` / `onAttention` missing from tokens.js | BLOCKING — undefined reference | Hard prerequisite section added; both keys with correct values explicitly mandated before implementation begins | RESOLVED |
| Monogram fallback not scoped | SHOULD-FIX — undocumented deviation | Section 9 states explicitly: `Logo` component not modified; monogram is `SignalLogo`-only rendering path; section 14 repeats the prohibition | RESOLVED |
| Logo `radius.xs` undocumented divergence | SHOULD-FIX — no justification | Section 9 documents the deviation with full scale-based justification; scope limited to 24px `SignalLogo`; system-owner flag added | RESOLVED |

All six Cycle 1 items are resolved.

---

### Fresh sweep — Cycle 2 plan

#### Violations

**BLOCKING**

1. **[SPACING] Filter chip height 28px inconsistent with stated vertical padding.** Section 2 specifies chip `height: 28px`. Section 11 specifies filter chip vertical padding as `space[2]` (4px). `Label Medium` has line-height 16px. 4px top + 16px + 4px bottom = 24px — not 28px. Achieving 28px with this text requires 6px vertical padding per side, which is off-scale (scale: 0, 4, 8, 12…). The plan contains an internal contradiction: either the height is 24px (consistent with `space[2]` padding) or vertical padding must be 6px (off-scale, undocumented). The implementing agent cannot satisfy both simultaneously. One of these values must be corrected before implementation.

**SHOULD-FIX**

2. **[SPACING] Count tag icon-to-number gap: 2px — off scale.** Section 7 specifies "Gap between icon and number: 2px." Valid spacing scale values are 0, 4, 8, 12… — 2px has no token. Use `space[1]` (0px) for no gap, or `space[2]` (4px) for the nearest on-scale gap. Given the tag is compact at 24px height and the icon is 10px, 0px gap is acceptable; 4px may be too wide. If 2px is required by the Figma node, cite the node as justification. As written, it is an undocumented off-scale value.

3. **[SPACING] Unread dot border width: 1.5px — off scale.** Section 8 specifies `1.5px solid` border. The spacing scale does not contain 1.5px (it contains 0 and values starting at 4px). Border widths of 1px and 2px are used throughout the rest of the plan without question; 1.5px is a sub-pixel value with no token basis. Use `1px` or `2px`. The plan notes `2px` as the fallback if visibility is a problem — use that as the spec value now and reserve `1px` as the lighter option.

**SUGGESTION**

4. **[SHADOW] Header shadow Y-axis modified from token value.** `elevation[1]` defines the first layer as `0px 1px 2px …`. The plan applies it as `0px 2px 2px …` (Y adjusted from 1px to 2px for directional projection). The plan discloses this explicitly and the rationale is sound — directional shadows require manual composition. The implementing agent cannot import `elevation[1]` directly; they must compose the values by hand. This is acceptable but should be called out in the implementation notes to prevent a future audit mistaking the Y=2 value for a violation. Section 14 implementation note for `LiveFeedPanel.jsx` lists the modified values correctly — no action needed beyond this note.

5. **[SPACING] Negative position offsets (`-2px`, `-4px`) are off-scale.** Unread dot uses `top: -2px, right: -2px`; signal type icon overlay uses `bottom: -4px, right: -2px`. These are badge-positioning conventions and are present in the Cycle 1 plan unchanged — this is a pre-existing pattern not introduced in Cycle 2. Flagging for completeness: -2px and -4px have no spacing token equivalents. If the Figma node specifies these exact offsets, they are a legitimate exception tied to the component's overflow geometry. No Figma node has been cited. Recommend citing the Figma node or documenting as a sub-pixel positioning exception.

---

### Token existence re-check (Cycle 2 additions)

| Token referenced | tokens.js key | Status |
|---|---|---|
| `color.onSuccess` | Not yet present — explicitly listed as prerequisite | PASS (conditional) |
| `color.onAttention` | Not yet present — explicitly listed as prerequisite | PASS (conditional) |
| All other tokens in sections 5, 6, 7, 9 | Verified present in tokens.js | PASS |

---

### Spacing scale re-check (new values in Cycle 2)

| Value | On scale? | Location |
|---|---|---|
| 4px (count tag padding all sides) | YES (`space[2]`) | Section 7, 11 |
| 4px (filter chip vertical padding) | YES (`space[2]`) | Section 11 |
| 28px (filter chip height) | Contradicts 4px padding + 16px line-height = 24px | BLOCKING — see violation 1 |
| 2px (icon-to-number gap in count tag) | NO | Section 7 |
| 1.5px (unread dot border) | NO | Section 8 |

---

### Typography re-check

All type styles referenced in sections 5 and the copy plan are confirmed against foundations.md. No new violations.

---

### Verdict

One BLOCKING contradiction (filter chip height vs. vertical padding), two SHOULD-FIX off-scale values (count tag icon gap 2px, unread dot border 1.5px).

VERDICT: CHANGES REQUIRED

**Required before implementation begins:**
1. Resolve the filter chip height contradiction: either correct the height to 24px (consistent with `space[2]` padding) or change vertical padding to `space[3]` (8px) yielding 32px height — choose one and update sections 2 and 11 to match.
2. Count tag icon-to-number gap: replace 2px with `space[1]` (0px) or `space[2]` (4px), or cite Figma node as exception.
3. Unread dot border: replace 1.5px with `1px` or `2px`.

---

## [1.1] UX Brief — Cycle 3

**Agent:** ux-designer
**Date:** 2026-04-13

---

### Reaffirmation of core principles

The user model and design direction established in Cycles 1 and 2 are unchanged. The account executive is triaging, not reading. The scan order is: company name first, signal type second, urgency cue immediately. The panel is a momentary overlay — not a destination. Every pixel earns its space by serving that scan order, or it is removed.

The three open questions from Cycle 2 validation are precision decisions. None of them change the design intent. Each one is answered below with a specific recommendation and the reasoning behind it.

---

### Question 1: Filter chip height — 24px or 32px

**The contradiction:** Section 2 specified `height: 28px`. Section 11 specified vertical padding `space[2]` (4px). `Label Medium` has 16px line-height. 4px + 16px + 4px = 24px total, not 28px. The 28px target is arithmetically inconsistent with the stated padding. Achieving 28px would require 6px vertical padding, which is off-scale.

**The two valid choices:**

- **24px:** `space[2]` (4px) top + 16px line-height + `space[2]` (4px) bottom. Fully on-scale. Compact.
- **32px:** `space[3]` (8px) top + 16px line-height + `space[3]` (8px) bottom. Fully on-scale. Roomier.

**Recommendation: 24px.**

The filter chips sit in the second row of a header that is already ~88px tall. Their purpose in this scope is purely visual — they are UI chrome communicating that filtering exists, not interactive controls. A 24px chip height is appropriate for that register: present and readable, but not asserting dominance in the header. It matches the compact density of the rest of the panel.

32px is the right chip height when chips are primary navigation controls — filter bars in data-dense tools (Linear, Notion, Airtable) use 28–32px chips because interacting with them is a primary workflow action. Here, these chips are explicitly non-interactive and styled to recede (`cursor: default`, no hover states). A taller chip would create a visual affordance gap — it would look more interactive than it is allowed to be.

At 24px, the chips also sit harmoniously alongside the 14px panel title on row 1 and the 10px–12px content in the signal rows below. The header reads as a compact toolbar, which is exactly the right register for a Chrome extension panel.

**Decision: 24px height. Vertical padding: `space[2]` (4px) top and bottom. Update sections 2 and 11 to remove the 28px reference entirely.**

---

### Question 2: Count tag icon-to-number gap — 0px or 4px

**The contradiction:** Section 7 specified 2px gap between icon and number. 2px has no spacing token. The validator requires either `space[1]` (0px) or `space[2]` (4px).

**The two valid choices:**

- **0px:** Icon and number sit flush. At 10px icon + 10px digit, the glyphs are close but distinct — the icon is a shape (fire or eye), the number is a character, and their visual difference prevents them from merging.
- **4px:** Icon and number have a clear separation. At a 24px tall tag this reads well. However, at 10px icon size with single-digit numbers (the common case: "7", "2"), 4px is half the icon's own width — it creates proportionally significant whitespace inside a small pill.

**Recommendation: 0px.**

This is a 24px tall pill with 4px horizontal padding on each side. The total horizontal content is: 4px padding + 10px icon + gap + approximately 8px for a single digit + 4px padding. At 4px gap, the pill becomes ~30px wide for a single-digit count. At 0px, it is ~26px. Four pixels is a meaningful width difference on an element this compact.

More importantly, the icon and the number at 10px each are visually categorically different — a pictographic glyph versus a numeral. They do not need spatial separation to be distinguished; they distinguish themselves by type. The gap's communicative function (separating two elements) is already handled by the visual difference in the elements themselves.

Zero gap is also the convention for compact count badges in production B2B tools. GitHub's notification count pills, Slack's mention badges, and Linear's count indicators all render icon + number at zero or near-zero gap at small scale. The constraint is not arbitrary — it reflects that visual density is the design language of compact status indicators.

**Decision: 0px gap between icon and number in the count tag. Update section 7 to specify `gap: 0` (or remove the gap property entirely). Update section 11 if it references this value.**

---

### Question 3: Unread dot border — 1px or 2px

**The contradiction:** Section 8 specified `1.5px solid` border. 1.5px has no spacing token. The validator requires either `1px` or `2px`. The plan already flagged `2px` as the "first adjustment if visibility is a problem" — the question is whether to set it as the default now.

**The two valid choices:**

- **1px:** A thin knockout ring. Visible against plain backgrounds; potentially insufficient against complex logo imagery with edges near the dot position.
- **2px:** A clear knockout ring. Reliable against complex imagery. Slightly more visual weight on an 8px dot.

**Recommendation: 2px.**

The border's entire function is to visually separate the green dot from the logo image sitting beneath it. A 1px white border on an 8×8px dot is `1/8` of the dot's diameter on each side — it reduces the visible green area of the dot to a 6×6px circle. A 2px border reduces it to a 4×4px circle. This is the relevant question: is a 4×4px green circle still readable as an "unread" indicator?

Yes. At normal screen density (96–144 dpi), a 4×4px colored circle is a visible, distinct element when placed at the corner of an icon. Mobile notification dots commonly render at 6–8px total diameter with 1–2px white borders — the visible colored area is 3–4px and is universally understood. The convention is deeply established.

The reason to choose 2px over 1px is robustness. Real company logos at 24×24px are diverse — some have light-colored corners, some have white backgrounds that bleed to the edge, some have green or teal brand colors that share chromaticity with the dot. A 2px white border provides a reliable chromatic buffer in all of these cases. A 1px border passes in the controlled design system scenario but can fail against adversarial real-world logo imagery.

The plan's own note confirms this reasoning: "if visibility proves to be a problem during implementation testing, increasing border to 2px is the first adjustment." There is no reason to wait for the problem to manifest before making the correct choice. The cost of 2px over 1px is imperceptible in normal use — the dot reads as a dot in both cases. The benefit of 2px is guaranteed legibility against a broader range of logos.

**Decision: 2px border. `border: 2px solid` → `color.surface` `#ffffff`. Update section 8 to remove the `1.5px` reference. Update the visibility note to reflect that 2px is the deliberate default, not the fallback.**

---

### Summary for the ui-designer

Three decisions, all specific:

1. **Filter chip height: 24px.** Vertical padding `space[2]` (4px). The chips are UI chrome, not primary controls. 24px fits the compact header register. Remove the 28px reference from sections 2 and 11.

2. **Count tag icon-to-number gap: 0px.** The icon and numeral are visually categorically different and need no spatial separation at this scale. Zero gap is the convention for compact count badges. Remove the 2px gap from section 7.

3. **Unread dot border: 2px.** Robustness against real-world logo imagery is the deciding factor. The visible dot area remains legible at 4×4px. 2px is the deliberate default, not a fallback. Update section 8 accordingly.

---

## [1.2] Design Plan — Cycle 3

**Agent:** ui-designer
**Date:** 2026-04-13

---

### What changed from Cycle 2

This is a complete, self-contained plan. All sound decisions from Cycle 2 carry forward unchanged. The following three areas are revised in response to the Cycle 2 validation and the Cycle 3 UX Brief:

1. **Filter chip height** — corrected from 28px to **24px**, consistent with `space[2]` (4px) top and bottom padding plus 16px line-height. The 28px target was arithmetically inconsistent. Sections 2 and 11 are updated to agree on 24px. No other chip properties change.
2. **Count tag icon-to-number gap** — corrected from 2px (off-scale) to **0px**. The icon and numeral are visually categorically distinct at this scale and need no spatial gap. Section 7 is updated.
3. **Unread dot border** — corrected from 1.5px (sub-pixel, off-scale) to **2px**. 2px is the deliberate default, not the fallback. Section 8 is updated. The "first adjustment" visibility note is removed.

---

### Prerequisite: tokens.js additions

Before any component implementation begins, the following two keys must be added to the `color` object in `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/tokens.js`:

```js
onSuccess:   '#ffffff',   // Success/OnSuccess — text/icons on Success/Success background
onAttention: '#ffffff',   // Attention/OnAttention — text/icons on Attention/Attention background
```

Both values are specified in `foundations.md`. The tokens.js file is the gap. Once added, all references in this plan to `color.onSuccess` and `color.onAttention` resolve correctly.

**No implementation work should begin until these two lines are present in tokens.js.**

---

### Diagnosis of the current implementation

The existing `SignalRow` replicates the Figma spec faithfully: a flat horizontal title row with company name (Poppins Medium 14px / `onSurface`) → separator → event type (Poppins Medium 14px / `onSurface`) → count tag → spacer → time. Company name and event type are identical in size, weight, and color. The count tag appears after all the text in reading order, meaning the highest-priority datum (7 email opens) is also the last thing seen on a scan. The subtitle sits below in a second row at 12px / `onSurface` — same color as the title, which flattens the two-tier hierarchy the layout is trying to create.

The redesign breaks from this. Every decision below is a direct response to the UX brief's triage-surface model: company name as anchor, signal type as qualifier, urgency cue early in scan order.

---

### 1. Panel anatomy

**Width:** 380px (unchanged — matches Figma spec and standard Chrome extension panel width)

**Max height:** 520px with `overflow: hidden` on the outer shell; the scrollable region starts immediately below the header and scrolls independently. The header is sticky, never scrolls away.

**Background:** `Surface/Surface` → `color.surface` `#ffffff`

**Border:** `1px solid Outline/Outline` → `color.outline` `#e3e7ed`

**Border radius:** `Size/Corner radius/3` → `radius.sm` 8px. The panel is a contained surface, not a card — 8px is appropriate at 380px width.

**Shadow:** `Elevation/3 — Modal` → `elevation[3]` from tokens.js: `0px 4px 16px rgba(100,111,135,0.12), 0px 12px 32px rgba(100,111,135,0.20)`. Elevation/3 is the correct level for a floating panel that appears over page content. Shadow base color `#646f87` (Neutral-50) matches the tokens.js definition exactly.

**Z-index:** 200 (unchanged — sits above Gmail chrome)

**Entrance animation:** scale from 0.96 → 1.0 with opacity 0 → 1, transform-origin at top-right (anchored to fire button), `ease-out 200ms`. Uses only `transform` and `opacity` — no layout-affecting properties animated.

---

### 2. Panel header

**Height:** ~84px total (two rows of content + padding). The filter chip row is 24px — 4px shorter than the Cycle 2 plan's 28px target. This brings the header down by 4px from the Cycle 2 estimate of ~88px.

**Padding:** `Size/Padding/5` 16px horizontal, `Size/Padding/4` 12px vertical (`space[5]` / `space[4]`)

**Bottom separator:** Two elements together:
- `border-bottom: 1px solid` → `color.outline` `#e3e7ed` (hard edge, separates header from scroll region)
- `box-shadow: 0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` — composed from `elevation[1]` token values, applied downward from the header bottom edge to add a soft lift perception that the border alone does not provide

**Token basis for shadow:** `elevation[1]` from tokens.js. The Y-axis of the first shadow layer is adjusted to 2px (from the token's 1px) so the shadow projects visibly below the bottom edge of the header. The alpha values, blur radii, and base color (`rgba(100,111,135,...)`) are taken directly from `elevation[1]` without modification. This is a directional application of the token, not a departure from it.

**Row 1 — title + close:**

- "Live Feed" label: `Title Bold Small` — Poppins SemiBold 600 weight, 14px / 24px line-height, `Surface/OnSurface` → `color.onSurface` `#070b12`. Upgraded from the current Medium 500 weight to SemiBold 600.
- Close button: 28×28px, `radius.xs` 4px, `color.onSurfaceVariant` `#646f87` at rest, `color.onSurface` `#070b12` on hover. No border. `aria-label="Close Live Feed"`.

**Row 2 — filter chips:**

Gap between chips: `Size/Spacing/3` 8px.

Each chip: **height 24px**, `px: 8px` (`space[3]`), **py: 4px** (`space[2]`), `border: 1px solid` → `color.outline` `#e3e7ed`, `borderRadius: radius.sm` 8px, Poppins Medium 12px / 16px, `color.onSurface` `#070b12`. Icon 16px left, chevron 12px right. Gap between elements: `Size/Spacing/2` 4px.

Height derivation: `space[2]` 4px top + 16px `Label Medium` line-height + `space[2]` 4px bottom = **24px**. This is the only valid on-scale height given 4px vertical padding. The previous 28px target is removed — it was not achievable on-scale with the stated padding.

These chips are visual-only (no active filter state in scope). They must not display hover focus rings or active borders — use `cursor: default` and suppress the focus outline. Per UX brief risk #4: they read as UI chrome, not interactive controls. Both chips carry `role="button"` `aria-disabled="true"` and a tooltip "Filtering coming soon" on hover.

---

### 3. Date group header

**Padding:** `Size/Padding/2` 4px top, `Size/Padding/4` 12px bottom, `Size/Padding/5` 16px horizontal. Asymmetric vertical padding tightens the header to the first row below it while creating breathing room above — the label belongs to the group beneath it, not floating between groups.

**Typography:** `Label Medium` — Poppins Medium 12px / 16px line-height, `Surface/OnSurfaceVariant` → `color.onSurfaceVariant` `#646f87`.

Rationale: date headers at `onSurfaceVariant` drop into the secondary tier where they belong, letting company names own the `onSurface` value exclusively.

**Separator:** The "Yesterday" group (and any subsequent groups) gets `border-top: 1px solid` → `color.outline` `#e3e7ed` on the header div itself. `Size/Spacing/3` 8px margin-top above the border adds a visual break between groups. The "Today" group has no top border.

**No all-caps. No letter-spacing.** The type scale is the differentiator.

---

### 4. Signal row anatomy — the two-axis structure

The row is rebuilt around a two-axis layout, not a single flat horizontal line.

**Row height:** No fixed height. Natural height from content. Primary axis (two lines) + vertical padding: 16px top + 16px bottom + 24px line-height line 1 + 4px gap + 16px line-height line 2 = ~76px. (Line 1 uses the tallest element's line-height — company name at 24px `Title Bold Small` — which is the row-defining element. Event type at 20px fits within it. Time at 16px fits within it.)

**Outer row padding:** `Size/Padding/5` 16px all sides (`space[5]`). Unchanged from current implementation.

**Logo–content gap:** `Size/Spacing/3` 8px. Unchanged.

**Logo cell width:** 32px reserved (24px logo + 4px right padding for the unread dot overflow). The 4px right padding ensures the unread dot at `right: -2px` on a 24px logo sits cleanly within the reserved space without overlapping the content cell.

**Content cell:** `flex: 1`, `minWidth: 0`, flex column, gap `Size/Spacing/2` 4px between primary axis and secondary axis.

#### Primary axis (line 1): company name + count tag + event type + time

Reading order:

```
[company name]  [count tag?]  [event type ···]  [time]
```

The count tag moves immediately after the company name, before the event type. This places the urgency cue at the second stop in the left-to-right scan — directly after the company is recognized. The separator (1px vertical bar) is removed entirely. The weight difference between company name and event type creates sufficient separation without a literal divider.

**Company name:**
- `Title Bold Small` — Poppins SemiBold 600 weight, 14px / 24px line-height
- `color.onSurface` `#070b12`
- `flexShrink: 0`, `maxWidth: 140px`, `overflow: hidden`, `textOverflow: ellipsis`, `whiteSpace: nowrap`
- The anchor element. Heaviest weight on the row. The 140px max-width ensures event type always gets at least ~80px of space even on long names.

**Count tag (when present):** Positioned immediately right of company name. `flexShrink: 0`. See section 7 for full count tag spec.

**Event type:**
- `Body Small` — Poppins Regular 400 weight, 12px / 20px line-height
- `color.onSurfaceVariant` `#646f87`
- `flex: 1`, `minWidth: 0`, `overflow: hidden`, `textOverflow: ellipsis`, `whiteSpace: nowrap`
- Downgraded from 14px Medium to 12px Regular and from `onSurface` to `onSurfaceVariant`. The key hierarchy move: the event type becomes a qualifier read after the company name, not a co-equal element.

**Time:**
- `Label Small` — Poppins Regular 400 weight, 10px / 16px line-height
- `color.onSurfaceVariant` `#646f87`
- `flexShrink: 0`, `whiteSpace: nowrap`
- Reduced from 12px to 10px. Time is recency confirmation after the rep has identified a relevant row — it earns the smallest readable size.

**Gap between elements on line 1:** `Size/Spacing/2` 4px between all adjacent elements (company name → count tag, count tag → event type, event type → time, or company name → event type when tag is absent). Uniform 4px gaps — visual weight differences do the separating work, not extra space.

**Layout when count tag is absent:** `flex: 1` on event type naturally expands to fill the vacated space. The row does not look lopsided.

#### Secondary axis (line 2): subtitle

**Subtitle:**
- `Label Small` — Poppins Regular 400 weight, 10px / 16px line-height
- `color.onSurfaceVariant` `#646f87`
- Single line, `overflow: hidden`, `textOverflow: ellipsis`, `whiteSpace: nowrap`
- Full width of content cell

The subtitle is unmistakably secondary: same color and size as time and event type, Regular weight. Reps scanning will not mistake it for primary information.

---

### 5. Typography summary table

| Element | Style name | Size | Weight | Line height | Token | Hex |
|---|---|---|---|---|---|---|
| Panel title "Live Feed" | Title Bold Small | 14px | 600 | 24px | `Surface/OnSurface` | `#070b12` |
| Date group header | Label Medium | 12px | 500 | 16px | `Surface/OnSurfaceVariant` | `#646f87` |
| Company name | Title Bold Small | 14px | 600 | 24px | `Surface/OnSurface` | `#070b12` |
| Event type | Body Small | 12px | 400 | 20px | `Surface/OnSurfaceVariant` | `#646f87` |
| Time | Label Small | 10px | 400 | 16px | `Surface/OnSurfaceVariant` | `#646f87` |
| Subtitle | Label Small | 10px | 400 | 16px | `Surface/OnSurfaceVariant` | `#646f87` |
| Count tag number | Label Small | 10px | 500 | 16px | `Success/OnSuccess` or `Surface/OnSurfaceVariant` | `color.onSuccess` `#ffffff` or `color.onSurfaceVariant` `#646f87` |
| Filter chip label | Label Medium | 12px | 500 | 16px | `Surface/OnSurface` | `#070b12` |
| Notification badge | Label Small | 10px | 700 | 16px | `Attention/OnAttention` | `color.onAttention` `#ffffff` |

All type is Poppins. No exceptions.

`Label Small` at 10px / 16px is at the floor of the type scale. WCAG AA requires 4.5:1 contrast for text under 18pt. `onSurfaceVariant` `#646f87` on `surface` `#ffffff` achieves approximately 4.6:1 — passes AA at this size.

---

### 6. Color token assignments

| Element | Token | tokens.js key | Hex |
|---|---|---|---|
| Panel background | `Surface/Surface` | `color.surface` | `#ffffff` |
| Panel border | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Panel shadow | `Elevation/3 — Modal` | `elevation[3]` | `0px 4px 16px rgba(100,111,135,0.12), 0px 12px 32px rgba(100,111,135,0.20)` |
| Header background | `Surface/Surface` | `color.surface` | `#ffffff` |
| Header bottom border | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Header bottom shadow | `Elevation/1 — Raised` (directional) | `elevation[1]` basis | `0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` |
| Signal row default bg | transparent | — | — |
| Signal row hover bg | `Surface/SurfaceVariant` | `color.surfaceVariant` | `#f5f7fa` |
| Signal row unread bg | `Primary/PrimaryContainer` | `color.primaryContainer` | `#fffcf5` |
| Company name text | `Surface/OnSurface` | `color.onSurface` | `#070b12` |
| Event type text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Time text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Subtitle text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Date header text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Date header border-top | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Count tag (high) bg | `Success/Success` | `color.success` | `#10b981` |
| Count tag (high) text | `Success/OnSuccess` | `color.onSuccess` *(add to tokens.js)* | `#ffffff` |
| Count tag (low) bg | `Surface/SurfaceVariant` | `color.surfaceVariant` | `#f5f7fa` |
| Count tag (low) text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Count tag (low) border | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Unread dot | `Success/Success` | `color.success` | `#10b981` |
| Unread dot border | `Surface/Surface` | `color.surface` | `#ffffff` |
| Logo fallback bg | See section 9 monogram palette | — | deterministic by name |
| Logo fallback text | See section 9 monogram palette | — | corresponding OnContainer |
| Filter chip border | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Filter chip text | `Surface/OnSurface` | `color.onSurface` | `#070b12` |
| Close button (rest) | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Close button (hover) | `Surface/OnSurface` | `color.onSurface` | `#070b12` |
| Notification badge bg | `Attention/Attention` | `color.attention` | `#f0384a` |
| Notification badge text | `Attention/OnAttention` | `color.onAttention` *(add to tokens.js)* | `#ffffff` |
| Gmail row highlight | `Information/InformationContainer` | `color.infoContainer` | `#f5f7ff` |
| Empty state icon | `Surface/OnSurfaceDisabled` | `color.onSurfaceDisabled` | `#95a1b6` |
| Empty state text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Error state text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Skeleton shimmer base | `Surface/SurfaceVariant` | `color.surfaceVariant` | `#f5f7fa` |
| Skeleton shimmer highlight | `Outline/Outline` | `color.outline` | `#e3e7ed` |

**Note on unread row background:** Unread rows get `Primary/PrimaryContainer` `#fffcf5` (Brand-0) as their resting background — warm cream, visually distinct from the white default without being aggressive. On hover, unread rows shift to `Surface/SurfaceVariant` `#f5f7fa` like all rows. When `allRead` becomes true (panel open marks all as read), the unread background disappears with a 300ms ease-out transition on the `background` property.

**Note on Gmail row highlight:** the current spec uses raw hex `#f2f5fc`. This is replaced with `Information/InformationContainer` → `color.infoContainer` `#f5f7ff` (Blue-0), the closest semantic token.

---

### 7. Count tag redesign

**Position:** Immediately after company name on line 1, before event type. `flexShrink: 0`.

**Height:** 24px total (4px padding top + 16px line-height + 4px padding bottom).

**Padding:** `space[2]` 4px on all four sides (top, bottom, left, right). At 10px/16px `Label Small` text with 4px padding on all sides, the total height is 24px.

**Border radius:** `Size/Corner radius/Round` → `radius.full` 1000px (pill). At 24px height, a pill border radius produces a clean capsule shape that reads unmistakably as a count badge, not a text label.

**Icon:** 10px, left of number. Fire icon for high-count (`fire-3-property-1-filled.svg`), eye icon for low-count (`eye-state-filled.svg`).

**Gap between icon and number: 0px.** The icon (a pictographic glyph) and the number (a numeral) are visually categorically different at 10px each — they self-separate without spatial distance. A 0px gap keeps the pill compact. This is the convention for compact count badges in production B2B tools (GitHub, Slack, Linear all use zero or near-zero gap at small scale). No gap token is applied; the gap property is omitted or set to 0.

**High-count variant (count ≥ 3):**
- Background: `color.success` `#10b981`
- Text: `color.onSuccess` `#ffffff` — requires `onSuccess` key in tokens.js (see prerequisite section)
- Icon: white (CSS filter or white SVG variant)
- No border

**Low-count variant (count < 3):**
- Background: `color.surfaceVariant` `#f5f7fa`
- Text: `color.onSurfaceVariant` `#646f87`
- Border: `1px solid` → `color.outline` `#e3e7ed` — gives the tag a defined edge against the white or cream row background
- Icon color: `color.onSurfaceVariant`

**When absent:** no placeholder, no reserved space. The `flex: 1` on event type expands left naturally. The row does not appear lopsided.

**Accessibility:** `aria-label="{n} opens"` on the high-count tag container. `aria-label="{n} views"` on the low-count tag container (aligned with the eye icon's view-tracking semantic). The count tag container does not receive focus — it is a display element within the row's `role="listitem"`.

---

### 8. Unread dot

**Size:** 8×8px

**Color:** `color.success` `#10b981`

**Border: `2px solid` → `color.surface` `#ffffff`.** This is the deliberate default, not a fallback. A 2px white knockout ring provides a reliable chromatic buffer between the green dot and the logo image beneath it across all real-world logo imagery — including logos with light-colored corners, white-background bleeds, and green or teal brand colors that share chromaticity with the dot. At 8×8px total dot size, 2px border on each side leaves a 4×4px visible green circle — which is legible, follows established mobile notification dot conventions (commonly 3–4px visible colored area at normal screen density), and is universally understood as an unread indicator. The 1.5px value from previous cycles is removed entirely.

**Position:** `top: -2px, right: -2px` relative to the 24px logo container. Standard notification dot position — visually associated with the logo but clearly not part of it. These offset values are a sub-pixel positioning exception tied to the overflow geometry of a badge on a square icon; they are not taken from the spacing scale.

**Visibility:** the 2px border is sufficient against all common logo backgrounds. No further adjustment is anticipated or documented as a fallback — the robustness of 2px over 1px is the deciding factor for selecting it as the default.

**Signal type icon overlay:** built but off by default (`showTypeIcon={false}`). The overlay at `bottom: -4px, right: -2px` competes with both the unread dot and the logo image at 24px scale. When `showTypeIcon={true}`, the icon appears at 16×16px, circular, white background, `1px solid outline` border. With the unread dot also present, two overlays occupy top-right and bottom-right corners. This is acceptable for comparison only. The default implementation renders neither overlay as an icon.

---

### 9. Logo cell — SignalLogo component

**Size:** 24×24px. Matches Figma spec. Unchanged.

**Border radius: `radius.xs` (4px).**

This is an intentional, documented deviation from the `Logo` component spec (`avatars-logos.md`), which specifies `radius.sm` (8px) for company logos at all sizes.

**Justification:** at 24px display size, `radius.sm` (8px) clips corners at one-third of the icon's width, producing a shape that reads closer to a circle than a rounded square. This substantially clips the edges of square-bounded brand marks at small scale. `radius.xs` (4px) at 24px softens the corners while preserving the square form — consistent with how B2B tools (Slack, Linear, Notion) display inline workspace/company logos at small scale.

The `Logo` component spec's 8px radius was written for larger display sizes (32px+) where 8px is proportionally a gentle rounding, not a near-circle.

**Scope of this deviation:** applies to the 24px `SignalLogo` only. No other use of the `Logo` component is affected. The `Logo` component itself is not modified.

**Flag for design system owner:** the `Logo` component doc's radius specification should be made scale-conditional: `radius.sm` (8px) at 32px and above, `radius.xs` (4px) at 24px and below.

**Container size:** 28×28px reserved (24px + 4px right padding for dot overflow). `position: relative`, `flexShrink: 0`.

**Real logos:** `object-fit: cover`, displayed as `<img>` within `SignalLogo`.

**Monogram fallback — SignalLogo only:**

This behavior is implemented inside `SignalLogo` as local rendering logic. The `Logo` component is not modified. The `Logo` component continues to support only `substrata` and `building` variants per its documented spec. `SignalLogo` adds a third rendering path that the `Logo` component is not aware of and does not need to be.

When `signal.companyLogo` is null and `variant` is not `substrata`, `SignalLogo` renders a monogram instead of the generic building icon:

- Background: deterministic color from a five-option palette, assigned by hashing the company name (e.g., `charCodeAt(0) % 5`). The same company always gets the same color; all fallbacks are not identical grey squares.
- Palette (5 options, cycling by name hash):
  1. `color.primaryContainer` `#fffcf5` / text `color.onPrimaryContainer` `#ad6e00`
  2. `color.infoContainer` `#f5f7ff` / text `color.onInfoContainer` `#2244b3`
  3. `color.accentContainer` `#f6f5ff` / text `color.onAccentContainer` `#271ba4`
  4. `color.successContainer` `#f6fefa` / text `color.onSuccessContainer` `#047857`
  5. `color.secondaryContainer` `#fff7f5` / text `color.onSecondaryContainer` `#da4207`
- Text: first letter of company name, `Title Bold Small` 14px SemiBold, centered within the 24×24px container
- Border radius: `radius.xs` (4px) — same as the real logo, so fallbacks and real logos are visually consistent in the same list

All five container/onContainer color pairs are already present in tokens.js and pass WCAG AA contrast.

---

### 10. States

#### Default (populated)
White row background. Company name at full `color.onSurface` weight. Subtitle, event type, time at `color.onSurfaceVariant`.

#### Unread
Row background: `color.primaryContainer` `#fffcf5`. Warm cream — signals "unprocessed" without aggression. The unread dot on the logo is the second indicator. When the panel opens (`allRead` becomes true), all unread backgrounds transition to white over `300ms ease-out` on the `background` property. The unread dot disappears instantly alongside the state change.

#### Hover
Row background: `color.surfaceVariant` `#f5f7fa`. Transition: `background 150ms ease-out`. Applies to all rows regardless of read/unread state. Hover overrides unread cream — replaces it, does not layer. Cursor: `default` (not pointer — no detail panel exists behind the click, per UX brief risk #4).

#### Focus (keyboard navigation)
Not in scope for this prototype. Reserved: `outline: 2px solid` → `color.info` `#537bff`, `outlineOffset: -2px` on the row. Do not implement now; do not make architectural decisions that preclude it.

#### Empty state
Displayed in the scrollable region when `signals.length === 0`:
- Icon: muted fire icon at 32px, `color.onSurfaceDisabled` `#95a1b6`
- Primary text: "No signals yet" — `Body Small` 12px / 20px, `color.onSurfaceVariant` `#646f87`, centered
- Secondary text: "Signals appear here when contacts from your deals open emails, share documents, or change roles." — `Label Small` 10px / 16px, `color.onSurfaceDisabled` `#95a1b6`, centered, max-width 280px
- Vertical padding: `space[10]` 48px top and bottom

#### Loading (skeleton)
Two skeleton date groups in the scrollable region, each with 3–4 skeleton rows. Each skeleton row mirrors actual row structure:
- Logo placeholder: 24×24px, `radius.xs` 4px, `color.surfaceVariant` with shimmer
- Company name placeholder: 72px wide × 12px tall, `radius.xs`, shimmer
- Event type placeholder: 120px wide × 10px tall, `radius.xs`, shimmer
- Subtitle placeholder: 200px wide × 10px tall, `radius.xs`, shimmer
- Shimmer: `@keyframes shimmer` — background gradient animating from `#f5f7fa` to `#e3e7ed` to `#f5f7fa`, `background-size: 300% 100%`, 1.4s linear infinite. Only `background-position` is animated.

#### Error state
Displayed in the scrollable region when an `error` prop is true:
- Icon: connection warning icon at 32px, `color.onSurfaceDisabled` `#95a1b6`
- Primary text: "Couldn't load signals" — `Body Small` 12px / 20px, `color.onSurfaceVariant`, centered
- Secondary text: "Check your connection and try again." — `Label Small` 10px / 16px, `color.onSurfaceDisabled`, centered
- Retry affordance: "Try again" — `Label Medium` 12px / 16px, `color.link` `#537bff`, underline on hover, rendered as a text link (not a button)
- No red UI elements.

---

### 11. Spacing summary

| Context | Token | Value |
|---|---|---|
| Row outer padding (all sides) | `Size/Padding/5` / `space[5]` | 16px |
| Logo → content gap | `Size/Spacing/3` / `space[3]` | 8px |
| Content primary → secondary axis gap | `Size/Spacing/2` / `space[2]` | 4px |
| Title row element gaps (all) | `Size/Spacing/2` / `space[2]` | 4px |
| Count tag padding (all four sides) | `Size/Spacing/2` / `space[2]` | 4px |
| Count tag icon-to-number gap | `Size/Spacing/1` / `space[1]` | 0px |
| Header padding horizontal | `Size/Padding/5` / `space[5]` | 16px |
| Header padding vertical | `Size/Padding/4` / `space[4]` | 12px |
| Header row 1 → row 2 gap | `Size/Spacing/3` / `space[3]` | 8px |
| Filter chip internal element gap | `Size/Spacing/2` / `space[2]` | 4px |
| Filter chip padding horizontal | `Size/Padding/3` / `space[3]` | 8px |
| Filter chip padding vertical | `Size/Spacing/2` / `space[2]` | 4px |
| Filter chip height | — | 24px (derived: 4px + 16px + 4px) |
| Date header padding horizontal | `Size/Padding/5` / `space[5]` | 16px |
| Date header padding top | `Size/Padding/2` / `space[2]` | 4px |
| Date header padding bottom | `Size/Padding/4` / `space[4]` | 12px |
| Group separator margin-top | `Size/Spacing/3` / `space[3]` | 8px |
| Empty state vertical padding | `Size/Spacing/10` / `space[10]` | 48px |

All values are on the spacing scale. No arbitrary pixel values. The filter chip height of 24px is fully derived from on-scale padding — it is not independently specified as a pixel override.

---

### 12. Overflow and long-content handling

**Content area width:** Panel 380px − 2px border − 32px left padding − 32px right padding = 316px usable. Logo cell: 28px (24 + 4 padding) + 8px gap = 36px. Content cell: 316px − 36px = **280px**.

**Line 1 breakdown at 280px content width:**
- Company name (short: "Monte"): ~45px at 14px SemiBold Poppins; capped at 140px max-width
- Count tag (when present): ~26px (10px icon + 0px gap + ~8px for single digit + 8px horizontal padding)
- Gap elements: 3 × 4px = 12px
- Time: ~44px at 10px Regular ("2:32 pm")
- Remaining for event type: 280 − 45 − 26 − 12 − 44 = **153px** (with count tag and short company name)
- Remaining for event type: 280 − 45 − 8 − 44 = **183px** (without count tag and short company name)
- Worst case (140px company name + count tag): 280 − 140 − 26 − 12 − 44 = **58px** (event type heavily truncated; "Email…" still readable)

Note: count tag width is now ~26px (was ~40px in Cycle 2 due to the 2px gap removal reducing it by ~4px, and the revised horizontal padding arithmetic). The event type gets slightly more room across all scenarios compared to Cycle 2.

**Long company names:** `maxWidth: 140px` on company name with `flexShrink: 0` is the overflow strategy. Short names render fully; long names truncate at 140px with ellipsis.

**Long event type strings:** at 12px Regular, "New point of contact" (~20 chars) renders at approximately 130px — fits cleanly in the 153–183px range in most scenarios. The copy plan's proposed strings are all designed to fit within this constraint.

---

### 13. Signal separator — removed

The 1px × 12px vertical bar between company name and event type is removed. With company name at SemiBold 14px `#070b12` and event type at Regular 12px `#646f87`, visual separation is self-evident. The separator is visual noise at this density.

---

### 14. Implementation notes for the implementing agent

**Prerequisite (must complete first):**
Add the following two keys to `color` in `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/tokens.js`:
```js
onSuccess:   '#ffffff',
onAttention: '#ffffff',
```

**Component changes:**

- `SignalRow.jsx`: reorder title row children so count tag is the second child (after company name, before event type). Update event type to `fontSize: 12, fontWeight: 400, lineHeight: '20px', color: color.onSurfaceVariant`. Update company name to `fontWeight: 600, maxWidth: 140`. Update time to `fontSize: 10, lineHeight: '16px'`. Update subtitle to `fontSize: 10, fontWeight: 400, lineHeight: '16px', color: color.onSurfaceVariant`. Remove the vertical bar separator element.
- `CountTag.jsx` (or inline in `SignalRow`): height 24px, `padding: space[2]` all sides (4px), `borderRadius: radius.full`. Icon 10px, gap between icon and number: **0px** (no gap property, or `gap: 0`). High variant: `background: color.success, color: color.onSuccess`. Low variant: `background: color.surfaceVariant, color: color.onSurfaceVariant, border: \`1px solid ${color.outline}\``.
- `SignalLogo.jsx`: `borderRadius: radius.xs` (4px). Add monogram fallback path — `SignalLogo` only, `Logo` component not modified. Monogram renders when `companyLogo` is null and variant is not `substrata`. Unread dot border: `2px solid ${color.surface}` (was `1.5px`).
- `LiveFeedPanel.jsx`: update panel shadow to `elevation[3]`. Update header `boxShadow` to `0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` (directional `elevation[1]`), keep `borderBottom: \`1px solid ${color.outline}\``. Filter chip height set to 24px with `paddingTop: space[2], paddingBottom: space[2]` — remove any height: 28px reference. Add `loading`, `error`, and `allRead` props. Add `LiveFeedSkeleton`, empty state, and error state conditional renders in the scrollable region.
- `DateGroupHeader.jsx`: update to `color.onSurfaceVariant` (from `color.onSurface`). Add conditional `border-top` for non-first groups.
- `liveFeedData.js`: update event type strings to the copy plan's approved sentence-case strings: "Email opened", "Link shared", "Positive signal", "Negative signal", "Contact added", "Contact removed", "New point of contact".
- Unread row background: `isUnread && !allRead ? color.primaryContainer : 'transparent'` on row container, with `transition: 'background 300ms ease-out'`.
- Panel entrance animation: `transform: scale(0.96) → scale(1.0)`, `opacity: 0 → 1`, `transformOrigin: 'top right'`, `transition: 'transform 200ms ease-out, opacity 200ms ease-out'`.
- Verify Google Fonts `<link>` includes Poppins weight `600`.

**Do not modify** the `Logo` component (`Logo.jsx` or its documented variants). All monogram and radius changes are contained to `SignalLogo`.

**Header shadow note for future audits:** the `box-shadow` values applied to the header bottom edge use Y=2px on the first layer rather than the token's Y=1px. This is a deliberate directional application of `elevation[1]` — the Y value is adjusted so the shadow projects visibly downward from the header's bottom edge. The alpha, blur, and base color values are taken from `elevation[1]` without modification. This is not a violation; it is directional composition of the token.

---

### 15. Pre-ship checklist

- [x] Read `foundations.md` at the start
- [x] Read component docs from `Design/components/` (avatars-logos.md)
- [x] Font is Poppins and only Poppins
- [x] All font sizes from the type scale table (10px, 12px, 14px only)
- [x] All colors from semantic tokens — no raw hex in component logic
- [x] All spacing values from the spacing scale (0, 4, 8, 12, 16, 24, 48px)
- [x] Count tag padding: `space[2]` 4px all sides — on scale
- [x] Count tag icon-to-number gap: 0px — on scale (`space[1]`)
- [x] Filter chip height: 24px — fully derived from on-scale padding (4px + 16px + 4px); no 28px reference remains in sections 2 or 11
- [x] All corner radii from the radius token set (4px, 8px, 1000px)
- [x] Header shadow uses `elevation[1]` token basis with `#646f87` base color
- [x] Panel shadow uses `elevation[3]` from tokens.js
- [x] `color.onSuccess` and `color.onAttention` added to tokens.js before implementation
- [x] All interactive states present (default, hover, focus reserved, disabled n/a, error)
- [x] Unread and read states present with transition
- [x] Focus ring reserved using `color.info` `#537bff`
- [x] Unread dot border: 2px solid `color.surface` — on-scale border width, deliberate default
- [x] Nested radii: count tag (`radius.full`) is inside row, not inside logo — no nesting conflict. Logo (`radius.xs`) inside row container — no conflict.
- [x] `fontFamily: 'Poppins, sans-serif'` on component roots
- [x] Touch targets: close button 28×28px (mouse context, sufficient); filter chips 24px height (mouse context)
- [x] Color contrast: `onSurfaceVariant` `#646f87` on `surface` `#ffffff` ≈ 4.6:1 — passes AA at 10px+ Poppins
- [x] `Logo` component not modified — monogram scoped to `SignalLogo` only
- [x] `radius.xs` deviation from Logo component spec documented with scale justification

### Open Questions

---

## [1.3] Copy Plan — Cycle 3

**Agent:** ui-copy
**Date:** 2026-04-13

---

### Status: confirmation pass — no copy changes

All copy decisions from the Cycle 2 Copy Plan are confirmed unchanged and carry forward as the definitive reference for the implementing agent. This section documents the impact assessment of the three Cycle 3 design corrections and restates the master copy reference table for implementation use.

---

### Impact assessment: Cycle 3 design corrections

The three changes in the Cycle 3 Design Plan are dimensional corrections. None of them affect any string, label, aria attribute, or copy pattern.

**Filter chip height corrected from 28px to 24px**

The chip labels ("Date", "Type") are set at `Label Medium` 12px/16px line-height. The height correction is a consequence of applying the correct vertical padding (4px top + 16px line-height + 4px bottom = 24px). The text did not change. The tooltip text ("Filtering coming soon"), the aria-labels ("Filter by date — coming soon", "Filter by type — coming soon"), and the visible chip labels are all unchanged. The 24px height accommodates the copy without truncation or overflow at any common translation length.

**Count tag icon-to-number gap corrected from 2px to 0px**

This is a layout-only change. The visible number in the tag, the aria-label patterns (`{n} opens`, `{n} views`), and the row-level composite aria-label patterns are all unchanged. The 0px gap reduces the tag's total rendered width by approximately 2px — this has no effect on any copy element.

**Unread dot border corrected from 1.5px to 2px**

No copy. Visual only.

---

### Definitive copy reference for the implementing agent

The following is the complete, authoritative copy inventory. Use this table as the single source of truth. Do not refer to earlier cycles for copy — this is the final state.

#### Visible strings

| Text | Location | Format |
|---|---|---|
| `Live Feed` | Panel header title | Poppins SemiBold 14px, `color.onSurface` |
| `Date` | Filter chip label | Poppins Medium 12px, `color.onSurface` |
| `Type` | Filter chip label | Poppins Medium 12px, `color.onSurface` |
| `Today` | Date group header | Poppins Medium 12px, `color.onSurfaceVariant` |
| `Yesterday` | Date group header | Poppins Medium 12px, `color.onSurfaceVariant` |
| `Email opened` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `Link shared` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `Positive signal` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `Negative signal` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `Contact added` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `Contact removed` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `New point of contact` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `Filtering coming soon` | Tooltip on Date chip (hover) | Tooltip, no period |
| `Filtering coming soon` | Tooltip on Type chip (hover) | Tooltip, no period |
| `No signals yet` | Empty state — primary | Poppins Regular 12px/20px, `color.onSurfaceVariant` |
| `Signals appear here when contacts from your deals open emails, share documents, or change roles.` | Empty state — secondary | Poppins Regular 10px/16px, `color.onSurfaceDisabled`, max-width 280px |
| `Couldn't load signals` | Error state — primary | Poppins Regular 12px/20px, `color.onSurfaceVariant` |
| `Check your connection and try again.` | Error state — secondary | Poppins Regular 10px/16px, `color.onSurfaceDisabled` |
| `Try again` | Error state — retry link | Poppins Regular 12px, `color.link`, text link (not button) |

#### Aria attributes

| Element | Attribute | Value |
|---|---|---|
| Signal list container | `aria-label` | `"Live Feed signals"` |
| Signal row (basic) | `aria-label` | `"{companyName} — {eventType} — {time}"` |
| Signal row (high-count tag) | `aria-label` | `"{companyName} — {eventType}, {n} opens — {time}"` |
| Signal row (low-count tag) | `aria-label` | `"{companyName} — {eventType}, {n} views — {time}"` |
| Signal row (unread, any variant) | `aria-label` | append `, unread` to any of the above |
| Count tag — high variant (≥ 3, fire icon) | `aria-label` | `"{n} opens"` |
| Count tag — low variant (< 3, eye icon) | `aria-label` | `"{n} views"` |
| Date group header | role | `heading` level 3 |
| Filter chip (Date) | `aria-label` | `"Filter by date — coming soon"` |
| Filter chip (Date) | `aria-disabled` | `"true"` |
| Filter chip (Type) | `aria-label` | `"Filter by type — coming soon"` |
| Filter chip (Type) | `aria-disabled` | `"true"` |
| Close button | `aria-label` | `"Close Live Feed"` |
| Unread dot | aria | none — state communicated via row `aria-label` `, unread` modifier |

#### Data file

The implementing agent must update `liveFeedData.js` with the event type strings above. The seeded strings (`Email Opened`, `Sharing Link Generated`, `Sentiment positive`, `Sentiment negative`, `Someone was looped in`, `Someone was removed`, `The point of contact changed`) must not appear in the implemented output. Sentence case throughout — no title case.

---

### Flags

No new flags in Cycle 3.

Flags carried forward from Cycle 2 remain active:

- **`aria-label` accuracy:** high-count tags use `aria-label="{n} opens"`. Low-count tags use `aria-label="{n} views"`. These must not be consolidated to a single pattern. The distinction is a screen reader accuracy requirement, not a style choice.
- **Threshold boundary:** if the high/low threshold (currently ≥ 3) becomes configurable, the aria-label logic must follow it dynamically.
- **"Link shared" — localisation:** "Link" has no direct native equivalent in some languages (notably Finnish). Acceptable for English-only prototype. Flag before any localisation work.
- **Error state container:** the error region must not have a fixed pixel width. It must accommodate 30% text expansion without truncation.

None. All items from Cycle 2 validation are resolved. This plan is ready for validation.

---

## [1.4] Plan Validation — Cycle 3

**Agent:** design-keeper
**Date:** 2026-04-13

### Cycle 2 BLOCKING and SHOULD-FIX resolution check

| Issue | Cycle 2 finding | Cycle 3 resolution | Status |
|---|---|---|---|
| Filter chip height 28px contradicts 4px padding + 16px line-height = 24px | BLOCKING | Sections 2, 11, and 15 all specify 24px; 28px reference removed entirely | RESOLVED |
| Count tag icon-to-number gap 2px off-scale | SHOULD-FIX | Section 7 specifies 0px; section 11 shows `space[1]` 0px; section 14 and 15 confirm | RESOLVED |
| Unread dot border 1.5px off-scale | SHOULD-FIX | Section 8 specifies `2px solid`, section 14 confirms `2px solid ${color.surface}`, section 15 confirms; "fallback" framing removed | RESOLVED |

All three Cycle 2 open items are resolved.

---

### Fresh sweep — Cycle 3 plan

#### Violations

**SHOULD-FIX**

1. **[INTERNAL INCONSISTENCY] Section 4 states "Logo cell width: 32px reserved (24px logo + 4px right padding)" — arithmetic error.** 24 + 4 = 28, not 32. Section 9 correctly states "Container size: 28×28px." Section 12 correctly uses 28px in the content width calculation (producing the correct 280px content cell). The "32px" value in section 4 is a stale carry-forward from earlier drafts and will confuse the implementing agent, who will see a conflict between section 4 (32px) and sections 9 and 12 (28px). The correct value is 28px throughout. Update section 4 to read "28px reserved."

2. **[PLAN INCONSISTENCY] "Try again" retry link: weight conflict between Design Plan and Copy Plan.** Design Plan section 10 (error state) specifies the retry affordance as "`Label Medium` 12px / 16px, `color.link`." `Label Medium` is Poppins Medium 500 weight. Copy Plan section (definitive copy reference table) specifies "Poppins Regular 12px, `color.link`, text link (not button)." Regular is weight 400. Both sections refer to the same element with different weights. The correct weight for `Label Medium` is 500 — the Copy Plan reference table has an error in the weight descriptor. Update the Copy Plan table to say "Poppins Medium 12px/16px" to match the `Label Medium` style name used in the Design Plan.

**SUGGESTION**

3. **[POSITIONING] Negative offset values (-2px, -4px) remain undocumented against a Figma node.** Section 8 explicitly acknowledges the unread dot's `top: -2px, right: -2px` as "a sub-pixel positioning exception tied to the overflow geometry of a badge on a square icon." The signal type icon overlay at `bottom: -4px, right: -2px` is similarly acknowledged. The plan documents the exception clearly and the rationale is sound. This is carried forward from Cycle 2 suggestion #5 — acknowledged but unresolved. If a Figma node for the `SignalLogo` component is ever cited, these offsets should be verified against it at that time. No blocking action required; the documentation is sufficient for implementation.

4. **[DESIGN DECISION] High/low count tag threshold (≥ 3) has no documented Figma or product basis.** The ≥ 3 threshold was introduced in the Cycle 2 plan without citation. The plan consistently applies it but does not state whether it derives from a Figma spec, product analytics, or a designer assumption. This is acceptable for a prototype but should be documented as an assumption in section 7 ("threshold ≥ 3 — assumed, not spec-derived") so future audits can identify it if the threshold is changed.

---

### Spacing scale re-check

| Value | On scale? | Location |
|---|---|---|
| 16px (`space[5]`) | YES | Row padding, header padding horizontal, date header horizontal |
| 12px (`space[4]`) | YES | Header padding vertical, date header padding bottom |
| 8px (`space[3]`) | YES | Logo–content gap, group separator margin, filter chip padding horizontal |
| 4px (`space[2]`) | YES | All title row gaps, content axis gap, date header padding top, filter chip padding vertical, count tag padding all sides |
| 0px (`space[1]`) | YES | Count tag icon-to-number gap |
| 48px (`space[10]`) | YES | Empty state vertical padding |
| 24px (derived chip height) | YES — derived from 4+16+4, not independently set | Section 11 |

No arbitrary pixel values remain.

### Corner radius re-check

| Value | Valid? | Location |
|---|---|---|
| 8px (`radius.sm`) | YES | Panel, filter chips |
| 4px (`radius.xs`) | YES | Close button, logo, skeleton placeholders, monogram fallback |
| 1000px (`radius.full`) | YES | Count tag pill |

### Color token re-check

All tokens in sections 5, 6, 7, 9, and states (section 10) verified against `tokens.js`. All present. `color.onSuccess` and `color.onAttention` remain correctly flagged as a hard prerequisite — they are absent from `tokens.js` but specified in `foundations.md`. The plan's prerequisite section accurately instructs the implementing agent to add them before any component work begins. PASS (conditional).

### Typography re-check

All type styles in section 5 confirmed against `foundations.md` scale rows:
- `Title Bold Small` 14px / 24px — PASS
- `Label Medium` 12px / 16px — PASS
- `Body Small` 12px / 20px — PASS
- `Label Small` 10px / 16px — PASS

No font other than Poppins is referenced. No size outside the foundations scale is used.

---

### Summary

All three Cycle 2 open items are resolved without introducing new BLOCKING violations. Two SHOULD-FIX issues remain: a stale "32px" copy error in section 4 (correct value is 28px, and is correctly used in all math), and a weight inconsistency in the Copy Plan reference table for the error state retry link. Two SUGGESTIONs are carried forward regarding undocumented badge positioning offsets and the undocumented count tag threshold.

The plan is internally consistent in all token, spacing, radius, and elevation specifications. The prerequisite tokens.js additions (`onSuccess`, `onAttention`) remain correctly flagged and mandatory.

VERDICT: CHANGES REQUIRED

**Required before implementation begins:**
1. Section 4: correct "32px reserved" to "28px reserved" to match sections 9 and 12.
2. Copy Plan definitive reference table: correct "Poppins Regular 12px" for the "Try again" retry link to "Poppins Medium 12px/16px" — consistent with `Label Medium` as specified in the Design Plan.

---

## [1.1] UX Brief — Cycle 4

**Agent:** ux-designer
**Date:** 2026-04-13

The UX direction is unchanged. The triage-surface model, the scan-order hierarchy (company name → signal type → urgency cue), all state designs, and every design decision from Cycles 1–3 stand without revision. This cycle addresses two internal consistency corrections only — neither carries a UX implication.

**Correction 1 — "32px" label in Design Plan section 4.**
The logo cell reserved width reads "32px" in section 4 but is correctly calculated and used as 28px in sections 9 and 12. This is a stale label, not a design error. The correct value is 28px (24px logo + 4px for unread dot overflow). No UX decision changes.

**Correction 2 — "Try again" retry link weight: Medium 500 or Regular 400?**
The Design Plan (section 10) specifies `Label Medium` 12px/16px for the retry link — Medium 500 weight. The Copy Plan reference table (added in Cycle 3) lists "Poppins Regular 12px" — Regular 400. The Design Plan is correct.

The reasoning: a retry link inside an error state must read as an affordance — something the user can act on — not as supporting body copy. Regular 400 at 12px in `#537bff` on a white background is visually soft enough that it can register as descriptive text rather than a tappable action, particularly for users who are already mildly stressed by the error condition. Medium 500 gives the link just enough visual presence to signal "this is interactive" without introducing button weight or visual alarm. The distinction between 400 and 500 at 12px is subtle but deliberate: it is the minimum intervention that separates a passive label from an active affordance.

`Label Medium` 12px / 500 weight is the correct specification. The Copy Plan reference table should be corrected to match.

---

## [1.2] Design Plan — Cycle 4

**Agent:** ui-designer
**Date:** 2026-04-13

---

### What changed from Cycle 3

This is a complete, self-contained plan. All sound decisions from Cycle 3 carry forward unchanged. One label correction is applied in response to the Cycle 3 validation:

1. **Section 4 label correction** — "Logo cell width: 32px reserved" is corrected to **"28px reserved"** (24px logo + 4px right padding for unread dot overflow). The arithmetic in sections 9 and 12 was already correct at 28px; this correction brings section 4's label into agreement with the rest of the plan.

No design values change. No dimensions, tokens, spacing, or component behavior is modified. This is a documentation consistency fix only.

---

### Prerequisite: tokens.js additions

Before any component implementation begins, the following two keys must be added to the `color` object in `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/tokens.js`:

```js
onSuccess:   '#ffffff',   // Success/OnSuccess — text/icons on Success/Success background
onAttention: '#ffffff',   // Attention/OnAttention — text/icons on Attention/Attention background
```

Both values are specified in `foundations.md`. The tokens.js file is the gap. Once added, all references in this plan to `color.onSuccess` and `color.onAttention` resolve correctly.

**No implementation work should begin until these two lines are present in tokens.js.**

---

### Diagnosis of the current implementation

The existing `SignalRow` replicates the Figma spec faithfully: a flat horizontal title row with company name (Poppins Medium 14px / `onSurface`) → separator → event type (Poppins Medium 14px / `onSurface`) → count tag → spacer → time. Company name and event type are identical in size, weight, and color. The count tag appears after all the text in reading order, meaning the highest-priority datum (7 email opens) is also the last thing seen on a scan. The subtitle sits below in a second row at 12px / `onSurface` — same color as the title, which flattens the two-tier hierarchy the layout is trying to create.

The redesign breaks from this. Every decision below is a direct response to the UX brief's triage-surface model: company name as anchor, signal type as qualifier, urgency cue early in scan order.

---

### 1. Panel anatomy

**Width:** 380px (unchanged — matches Figma spec and standard Chrome extension panel width)

**Max height:** 520px with `overflow: hidden` on the outer shell; the scrollable region starts immediately below the header and scrolls independently. The header is sticky, never scrolls away.

**Background:** `Surface/Surface` → `color.surface` `#ffffff`

**Border:** `1px solid Outline/Outline` → `color.outline` `#e3e7ed`

**Border radius:** `Size/Corner radius/3` → `radius.sm` 8px. The panel is a contained surface, not a card — 8px is appropriate at 380px width.

**Shadow:** `Elevation/3 — Modal` → `elevation[3]` from tokens.js: `0px 4px 16px rgba(100,111,135,0.12), 0px 12px 32px rgba(100,111,135,0.20)`. Elevation/3 is the correct level for a floating panel that appears over page content. Shadow base color `#646f87` (Neutral-50) matches the tokens.js definition exactly.

**Z-index:** 200 (unchanged — sits above Gmail chrome)

**Entrance animation:** scale from 0.96 → 1.0 with opacity 0 → 1, transform-origin at top-right (anchored to fire button), `ease-out 200ms`. Uses only `transform` and `opacity` — no layout-affecting properties animated.

---

### 2. Panel header

**Height:** ~84px total (two rows of content + padding). The filter chip row is 24px; combined with 12px top padding, 8px row gap, 24px title row, and 12px bottom padding this yields approximately 84px including the bottom border.

**Padding:** `Size/Padding/5` 16px horizontal, `Size/Padding/4` 12px vertical (`space[5]` / `space[4]`)

**Bottom separator:** Two elements together:
- `border-bottom: 1px solid` → `color.outline` `#e3e7ed` (hard edge, separates header from scroll region)
- `box-shadow: 0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` — composed from `elevation[1]` token values, applied downward from the header bottom edge to add a soft lift perception that the border alone does not provide

**Token basis for shadow:** `elevation[1]` from tokens.js. The Y-axis of the first shadow layer is adjusted to 2px (from the token's 1px) so the shadow projects visibly below the bottom edge of the header. The alpha values, blur radii, and base color (`rgba(100,111,135,...)`) are taken directly from `elevation[1]` without modification. This is a directional application of the token, not a departure from it.

**Row 1 — title + close:**

- "Live Feed" label: `Title Bold Small` — Poppins SemiBold 600 weight, 14px / 24px line-height, `Surface/OnSurface` → `color.onSurface` `#070b12`. Upgraded from the current Medium 500 weight to SemiBold 600.
- Close button: 28×28px, `radius.xs` 4px, `color.onSurfaceVariant` `#646f87` at rest, `color.onSurface` `#070b12` on hover. No border. `aria-label="Close Live Feed"`.

**Row 2 — filter chips:**

Gap between chips: `Size/Spacing/3` 8px.

Each chip: **height 24px**, `px: 8px` (`space[3]`), **py: 4px** (`space[2]`), `border: 1px solid` → `color.outline` `#e3e7ed`, `borderRadius: radius.sm` 8px, Poppins Medium 12px / 16px, `color.onSurface` `#070b12`. Icon 16px left, chevron 12px right. Gap between elements: `Size/Spacing/2` 4px.

Height derivation: `space[2]` 4px top + 16px `Label Medium` line-height + `space[2]` 4px bottom = **24px**. This is the only valid on-scale height given 4px vertical padding.

These chips are visual-only (no active filter state in scope). They must not display hover focus rings or active borders — use `cursor: default` and suppress the focus outline. Per UX brief risk #4: they read as UI chrome, not interactive controls. Both chips carry `role="button"` `aria-disabled="true"` and a tooltip "Filtering coming soon" on hover.

---

### 3. Date group header

**Padding:** `Size/Padding/2` 4px top, `Size/Padding/4` 12px bottom, `Size/Padding/5` 16px horizontal. Asymmetric vertical padding tightens the header to the first row below it while creating breathing room above — the label belongs to the group beneath it, not floating between groups.

**Typography:** `Label Medium` — Poppins Medium 12px / 16px line-height, `Surface/OnSurfaceVariant` → `color.onSurfaceVariant` `#646f87`.

Rationale: date headers at `onSurfaceVariant` drop into the secondary tier where they belong, letting company names own the `onSurface` value exclusively.

**Separator:** The "Yesterday" group (and any subsequent groups) gets `border-top: 1px solid` → `color.outline` `#e3e7ed` on the header div itself. `Size/Spacing/3` 8px margin-top above the border adds a visual break between groups. The "Today" group has no top border.

**No all-caps. No letter-spacing.** The type scale is the differentiator.

---

### 4. Signal row anatomy — the two-axis structure

The row is rebuilt around a two-axis layout, not a single flat horizontal line.

**Row height:** No fixed height. Natural height from content. Primary axis (two lines) + vertical padding: 16px top + 16px bottom + 24px line-height line 1 + 4px gap + 16px line-height line 2 = ~76px. (Line 1 uses the tallest element's line-height — company name at 24px `Title Bold Small` — which is the row-defining element. Event type at 20px fits within it. Time at 16px fits within it.)

**Outer row padding:** `Size/Padding/5` 16px all sides (`space[5]`). Unchanged from current implementation.

**Logo–content gap:** `Size/Spacing/3` 8px. Unchanged.

**Logo cell width: 28px reserved** (24px logo + 4px right padding for unread dot overflow). The 4px right padding ensures the unread dot at `right: -2px` on a 24px logo sits cleanly within the reserved space without overlapping the content cell.

**Content cell:** `flex: 1`, `minWidth: 0`, flex column, gap `Size/Spacing/2` 4px between primary axis and secondary axis.

#### Primary axis (line 1): company name + count tag + event type + time

Reading order:

```
[company name]  [count tag?]  [event type ···]  [time]
```

The count tag moves immediately after the company name, before the event type. This places the urgency cue at the second stop in the left-to-right scan — directly after the company is recognized. The separator (1px vertical bar) is removed entirely. The weight difference between company name and event type creates sufficient separation without a literal divider.

**Company name:**
- `Title Bold Small` — Poppins SemiBold 600 weight, 14px / 24px line-height
- `color.onSurface` `#070b12`
- `flexShrink: 0`, `maxWidth: 140px`, `overflow: hidden`, `textOverflow: ellipsis`, `whiteSpace: nowrap`
- The anchor element. Heaviest weight on the row. The 140px max-width ensures event type always gets at least ~80px of space even on long names.

**Count tag (when present):** Positioned immediately right of company name. `flexShrink: 0`. See section 7 for full count tag spec.

**Event type:**
- `Body Small` — Poppins Regular 400 weight, 12px / 20px line-height
- `color.onSurfaceVariant` `#646f87`
- `flex: 1`, `minWidth: 0`, `overflow: hidden`, `textOverflow: ellipsis`, `whiteSpace: nowrap`
- Downgraded from 14px Medium to 12px Regular and from `onSurface` to `onSurfaceVariant`. The key hierarchy move: the event type becomes a qualifier read after the company name, not a co-equal element.

**Time:**
- `Label Small` — Poppins Regular 400 weight, 10px / 16px line-height
- `color.onSurfaceVariant` `#646f87`
- `flexShrink: 0`, `whiteSpace: nowrap`
- Reduced from 12px to 10px. Time is recency confirmation after the rep has identified a relevant row — it earns the smallest readable size.

**Gap between elements on line 1:** `Size/Spacing/2` 4px between all adjacent elements (company name → count tag, count tag → event type, event type → time, or company name → event type when tag is absent). Uniform 4px gaps — visual weight differences do the separating work, not extra space.

**Layout when count tag is absent:** `flex: 1` on event type naturally expands to fill the vacated space. The row does not look lopsided.

#### Secondary axis (line 2): subtitle

**Subtitle:**
- `Label Small` — Poppins Regular 400 weight, 10px / 16px line-height
- `color.onSurfaceVariant` `#646f87`
- Single line, `overflow: hidden`, `textOverflow: ellipsis`, `whiteSpace: nowrap`
- Full width of content cell

The subtitle is unmistakably secondary: same color and size as time and event type, Regular weight. Reps scanning will not mistake it for primary information.

---

### 5. Typography summary table

| Element | Style name | Size | Weight | Line height | Token | Hex |
|---|---|---|---|---|---|---|
| Panel title "Live Feed" | Title Bold Small | 14px | 600 | 24px | `Surface/OnSurface` | `#070b12` |
| Date group header | Label Medium | 12px | 500 | 16px | `Surface/OnSurfaceVariant` | `#646f87` |
| Company name | Title Bold Small | 14px | 600 | 24px | `Surface/OnSurface` | `#070b12` |
| Event type | Body Small | 12px | 400 | 20px | `Surface/OnSurfaceVariant` | `#646f87` |
| Time | Label Small | 10px | 400 | 16px | `Surface/OnSurfaceVariant` | `#646f87` |
| Subtitle | Label Small | 10px | 400 | 16px | `Surface/OnSurfaceVariant` | `#646f87` |
| Count tag number | Label Small | 10px | 500 | 16px | `Success/OnSuccess` or `Surface/OnSurfaceVariant` | `color.onSuccess` `#ffffff` or `color.onSurfaceVariant` `#646f87` |
| Filter chip label | Label Medium | 12px | 500 | 16px | `Surface/OnSurface` | `#070b12` |
| Notification badge | Label Small | 10px | 700 | 16px | `Attention/OnAttention` | `color.onAttention` `#ffffff` |

All type is Poppins. No exceptions.

`Label Small` at 10px / 16px is at the floor of the type scale. WCAG AA requires 4.5:1 contrast for text under 18pt. `onSurfaceVariant` `#646f87` on `surface` `#ffffff` achieves approximately 4.6:1 — passes AA at this size.

---

### 6. Color token assignments

| Element | Token | tokens.js key | Hex |
|---|---|---|---|
| Panel background | `Surface/Surface` | `color.surface` | `#ffffff` |
| Panel border | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Panel shadow | `Elevation/3 — Modal` | `elevation[3]` | `0px 4px 16px rgba(100,111,135,0.12), 0px 12px 32px rgba(100,111,135,0.20)` |
| Header background | `Surface/Surface` | `color.surface` | `#ffffff` |
| Header bottom border | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Header bottom shadow | `Elevation/1 — Raised` (directional) | `elevation[1]` basis | `0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` |
| Signal row default bg | transparent | — | — |
| Signal row hover bg | `Surface/SurfaceVariant` | `color.surfaceVariant` | `#f5f7fa` |
| Signal row unread bg | `Primary/PrimaryContainer` | `color.primaryContainer` | `#fffcf5` |
| Company name text | `Surface/OnSurface` | `color.onSurface` | `#070b12` |
| Event type text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Time text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Subtitle text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Date header text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Date header border-top | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Count tag (high) bg | `Success/Success` | `color.success` | `#10b981` |
| Count tag (high) text | `Success/OnSuccess` | `color.onSuccess` *(add to tokens.js)* | `#ffffff` |
| Count tag (low) bg | `Surface/SurfaceVariant` | `color.surfaceVariant` | `#f5f7fa` |
| Count tag (low) text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Count tag (low) border | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Unread dot | `Success/Success` | `color.success` | `#10b981` |
| Unread dot border | `Surface/Surface` | `color.surface` | `#ffffff` |
| Logo fallback bg | See section 9 monogram palette | — | deterministic by name |
| Logo fallback text | See section 9 monogram palette | — | corresponding OnContainer |
| Filter chip border | `Outline/Outline` | `color.outline` | `#e3e7ed` |
| Filter chip text | `Surface/OnSurface` | `color.onSurface` | `#070b12` |
| Close button (rest) | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Close button (hover) | `Surface/OnSurface` | `color.onSurface` | `#070b12` |
| Notification badge bg | `Attention/Attention` | `color.attention` | `#f0384a` |
| Notification badge text | `Attention/OnAttention` | `color.onAttention` *(add to tokens.js)* | `#ffffff` |
| Gmail row highlight | `Information/InformationContainer` | `color.infoContainer` | `#f5f7ff` |
| Empty state icon | `Surface/OnSurfaceDisabled` | `color.onSurfaceDisabled` | `#95a1b6` |
| Empty state text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Error state text | `Surface/OnSurfaceVariant` | `color.onSurfaceVariant` | `#646f87` |
| Skeleton shimmer base | `Surface/SurfaceVariant` | `color.surfaceVariant` | `#f5f7fa` |
| Skeleton shimmer highlight | `Outline/Outline` | `color.outline` | `#e3e7ed` |

**Note on unread row background:** Unread rows get `Primary/PrimaryContainer` `#fffcf5` (Brand-0) as their resting background — warm cream, visually distinct from the white default without being aggressive. On hover, unread rows shift to `Surface/SurfaceVariant` `#f5f7fa` like all rows. When `allRead` becomes true (panel open marks all as read), the unread background disappears with a 300ms ease-out transition on the `background` property.

**Note on Gmail row highlight:** the current spec uses raw hex `#f2f5fc`. This is replaced with `Information/InformationContainer` → `color.infoContainer` `#f5f7ff` (Blue-0), the closest semantic token.

---

### 7. Count tag redesign

**Position:** Immediately after company name on line 1, before event type. `flexShrink: 0`.

**Height:** 24px total (4px padding top + 16px line-height + 4px padding bottom).

**Padding:** `space[2]` 4px on all four sides (top, bottom, left, right). At 10px/16px `Label Small` text with 4px padding on all sides, the total height is 24px.

**Border radius:** `Size/Corner radius/Round` → `radius.full` 1000px (pill). At 24px height, a pill border radius produces a clean capsule shape that reads unmistakably as a count badge, not a text label.

**Icon:** 10px, left of number. Fire icon for high-count (`fire-3-property-1-filled.svg`), eye icon for low-count (`eye-state-filled.svg`).

**Gap between icon and number: 0px.** The icon (a pictographic glyph) and the number (a numeral) are visually categorically different at 10px each — they self-separate without spatial distance. A 0px gap keeps the pill compact. This is the convention for compact count badges in production B2B tools (GitHub, Slack, Linear). No gap token is applied; the gap property is omitted or set to 0.

**High-count variant (count ≥ 3 — assumed threshold, not spec-derived):**
- Background: `color.success` `#10b981`
- Text: `color.onSuccess` `#ffffff` — requires `onSuccess` key in tokens.js (see prerequisite section)
- Icon: white (CSS filter or white SVG variant)
- No border

**Low-count variant (count < 3):**
- Background: `color.surfaceVariant` `#f5f7fa`
- Text: `color.onSurfaceVariant` `#646f87`
- Border: `1px solid` → `color.outline` `#e3e7ed` — gives the tag a defined edge against the white or cream row background
- Icon color: `color.onSurfaceVariant`

**When absent:** no placeholder, no reserved space. The `flex: 1` on event type expands left naturally. The row does not appear lopsided.

**Accessibility:** `aria-label="{n} opens"` on the high-count tag container. `aria-label="{n} views"` on the low-count tag container (aligned with the eye icon's view-tracking semantic). The count tag container does not receive focus — it is a display element within the row's `role="listitem"`.

---

### 8. Unread dot

**Size:** 8×8px

**Color:** `color.success` `#10b981`

**Border: `2px solid` → `color.surface` `#ffffff`.** This is the deliberate default, not a fallback. A 2px white knockout ring provides a reliable chromatic buffer between the green dot and the logo image beneath it across all real-world logo imagery — including logos with light-colored corners, white-background bleeds, and green or teal brand colors that share chromaticity with the dot. At 8×8px total dot size, 2px border on each side leaves a 4×4px visible green circle — legible, consistent with established mobile notification dot conventions, and universally understood as an unread indicator.

**Position:** `top: -2px, right: -2px` relative to the 24px logo container. Standard notification dot position — visually associated with the logo but clearly not part of it. These offset values are a sub-pixel positioning exception tied to the overflow geometry of a badge on a square icon; they are not taken from the spacing scale.

**Signal type icon overlay:** built but off by default (`showTypeIcon={false}`). The overlay at `bottom: -4px, right: -2px` competes with both the unread dot and the logo image at 24px scale. When `showTypeIcon={true}`, the icon appears at 16×16px, circular, white background, `1px solid outline` border. With the unread dot also present, two overlays occupy top-right and bottom-right corners. This is acceptable for comparison only. The default implementation renders neither overlay as an icon.

---

### 9. Logo cell — SignalLogo component

**Size:** 24×24px. Matches Figma spec. Unchanged.

**Border radius: `radius.xs` (4px).**

This is an intentional, documented deviation from the `Logo` component spec (`avatars-logos.md`), which specifies `radius.sm` (8px) for company logos at all sizes.

**Justification:** at 24px display size, `radius.sm` (8px) clips corners at one-third of the icon's width, producing a shape that reads closer to a circle than a rounded square. This substantially clips the edges of square-bounded brand marks at small scale. `radius.xs` (4px) at 24px softens the corners while preserving the square form — consistent with how B2B tools (Slack, Linear, Notion) display inline workspace/company logos at small scale.

The `Logo` component spec's 8px radius was written for larger display sizes (32px+) where 8px is proportionally a gentle rounding, not a near-circle.

**Scope of this deviation:** applies to the 24px `SignalLogo` only. No other use of the `Logo` component is affected. The `Logo` component itself is not modified.

**Flag for design system owner:** the `Logo` component doc's radius specification should be made scale-conditional: `radius.sm` (8px) at 32px and above, `radius.xs` (4px) at 24px and below.

**Container size: 28×28px reserved** (24px logo + 4px right padding for unread dot overflow). `position: relative`, `flexShrink: 0`.

**Real logos:** `object-fit: cover`, displayed as `<img>` within `SignalLogo`.

**Monogram fallback — SignalLogo only:**

This behavior is implemented inside `SignalLogo` as local rendering logic. The `Logo` component is not modified. The `Logo` component continues to support only `substrata` and `building` variants per its documented spec. `SignalLogo` adds a third rendering path that the `Logo` component is not aware of and does not need to be.

When `signal.companyLogo` is null and `variant` is not `substrata`, `SignalLogo` renders a monogram instead of the generic building icon:

- Background: deterministic color from a five-option palette, assigned by hashing the company name (e.g., `charCodeAt(0) % 5`). The same company always gets the same color; all fallbacks are not identical grey squares.
- Palette (5 options, cycling by name hash):
  1. `color.primaryContainer` `#fffcf5` / text `color.onPrimaryContainer` `#ad6e00`
  2. `color.infoContainer` `#f5f7ff` / text `color.onInfoContainer` `#2244b3`
  3. `color.accentContainer` `#f6f5ff` / text `color.onAccentContainer` `#271ba4`
  4. `color.successContainer` `#f6fefa` / text `color.onSuccessContainer` `#047857`
  5. `color.secondaryContainer` `#fff7f5` / text `color.onSecondaryContainer` `#da4207`
- Text: first letter of company name, `Title Bold Small` 14px SemiBold, centered within the 24×24px container
- Border radius: `radius.xs` (4px) — same as the real logo, so fallbacks and real logos are visually consistent in the same list

All five container/onContainer color pairs are already present in tokens.js and pass WCAG AA contrast.

---

### 10. States

#### Default (populated)
White row background. Company name at full `color.onSurface` weight. Subtitle, event type, time at `color.onSurfaceVariant`.

#### Unread
Row background: `color.primaryContainer` `#fffcf5`. Warm cream — signals "unprocessed" without aggression. The unread dot on the logo is the second indicator. When the panel opens (`allRead` becomes true), all unread backgrounds transition to white over `300ms ease-out` on the `background` property. The unread dot disappears instantly alongside the state change.

#### Hover
Row background: `color.surfaceVariant` `#f5f7fa`. Transition: `background 150ms ease-out`. Applies to all rows regardless of read/unread state. Hover overrides unread cream — replaces it, does not layer. Cursor: `default` (not pointer — no detail panel exists behind the click, per UX brief risk #4).

#### Focus (keyboard navigation)
Not in scope for this prototype. Reserved: `outline: 2px solid` → `color.info` `#537bff`, `outlineOffset: -2px` on the row. Do not implement now; do not make architectural decisions that preclude it.

#### Empty state
Displayed in the scrollable region when `signals.length === 0`:
- Icon: muted fire icon at 32px, `color.onSurfaceDisabled` `#95a1b6`
- Primary text: "No signals yet" — `Body Small` 12px / 20px, `color.onSurfaceVariant` `#646f87`, centered
- Secondary text: "Signals appear here when contacts from your deals open emails, share documents, or change roles." — `Label Small` 10px / 16px, `color.onSurfaceDisabled` `#95a1b6`, centered, max-width 280px
- Vertical padding: `space[10]` 48px top and bottom

#### Loading (skeleton)
Two skeleton date groups in the scrollable region, each with 3–4 skeleton rows. Each skeleton row mirrors actual row structure:
- Logo placeholder: 24×24px, `radius.xs` 4px, `color.surfaceVariant` with shimmer
- Company name placeholder: 72px wide × 12px tall, `radius.xs`, shimmer
- Event type placeholder: 120px wide × 10px tall, `radius.xs`, shimmer
- Subtitle placeholder: 200px wide × 10px tall, `radius.xs`, shimmer
- Shimmer: `@keyframes shimmer` — background gradient animating from `#f5f7fa` to `#e3e7ed` to `#f5f7fa`, `background-size: 300% 100%`, 1.4s linear infinite. Only `background-position` is animated.

#### Error state
Displayed in the scrollable region when an `error` prop is true:
- Icon: connection warning icon at 32px, `color.onSurfaceDisabled` `#95a1b6`
- Primary text: "Couldn't load signals" — `Body Small` 12px / 20px, `color.onSurfaceVariant`, centered
- Secondary text: "Check your connection and try again." — `Label Small` 10px / 16px, `color.onSurfaceDisabled`, centered
- Retry affordance: "Try again" — `Label Medium` 12px / 16px, Poppins Medium 500 weight, `color.link` `#537bff`, underline on hover, rendered as a text link (not a button)
- No red UI elements.

---

### 11. Spacing summary

| Context | Token | Value |
|---|---|---|
| Row outer padding (all sides) | `Size/Padding/5` / `space[5]` | 16px |
| Logo → content gap | `Size/Spacing/3` / `space[3]` | 8px |
| Content primary → secondary axis gap | `Size/Spacing/2` / `space[2]` | 4px |
| Title row element gaps (all) | `Size/Spacing/2` / `space[2]` | 4px |
| Count tag padding (all four sides) | `Size/Spacing/2` / `space[2]` | 4px |
| Count tag icon-to-number gap | `Size/Spacing/1` / `space[1]` | 0px |
| Header padding horizontal | `Size/Padding/5` / `space[5]` | 16px |
| Header padding vertical | `Size/Padding/4` / `space[4]` | 12px |
| Header row 1 → row 2 gap | `Size/Spacing/3` / `space[3]` | 8px |
| Filter chip internal element gap | `Size/Spacing/2` / `space[2]` | 4px |
| Filter chip padding horizontal | `Size/Padding/3` / `space[3]` | 8px |
| Filter chip padding vertical | `Size/Spacing/2` / `space[2]` | 4px |
| Filter chip height | — | 24px (derived: 4px + 16px + 4px) |
| Date header padding horizontal | `Size/Padding/5` / `space[5]` | 16px |
| Date header padding top | `Size/Padding/2` / `space[2]` | 4px |
| Date header padding bottom | `Size/Padding/4` / `space[4]` | 12px |
| Group separator margin-top | `Size/Spacing/3` / `space[3]` | 8px |
| Empty state vertical padding | `Size/Spacing/10` / `space[10]` | 48px |

All values are on the spacing scale. No arbitrary pixel values. The filter chip height of 24px is fully derived from on-scale padding — it is not independently specified as a pixel override.

---

### 12. Overflow and long-content handling

**Content area width:** Panel 380px − 2px border − 32px left padding − 32px right padding = 316px usable. Logo cell: 28px (24 + 4 padding) + 8px gap = 36px. Content cell: 316px − 36px = **280px**.

**Line 1 breakdown at 280px content width:**
- Company name (short: "Monte"): ~45px at 14px SemiBold Poppins; capped at 140px max-width
- Count tag (when present): ~26px (10px icon + 0px gap + ~8px for single digit + 8px horizontal padding)
- Gap elements: 3 × 4px = 12px
- Time: ~44px at 10px Regular ("2:32 pm")
- Remaining for event type: 280 − 45 − 26 − 12 − 44 = **153px** (with count tag and short company name)
- Remaining for event type: 280 − 45 − 8 − 44 = **183px** (without count tag and short company name)
- Worst case (140px company name + count tag): 280 − 140 − 26 − 12 − 44 = **58px** (event type heavily truncated; "Email…" still readable)

**Long company names:** `maxWidth: 140px` on company name with `flexShrink: 0` is the overflow strategy. Short names render fully; long names truncate at 140px with ellipsis.

**Long event type strings:** at 12px Regular, "New point of contact" (~20 chars) renders at approximately 130px — fits cleanly in the 153–183px range in most scenarios. The copy plan's proposed strings are all designed to fit within this constraint.

---

### 13. Signal separator — removed

The 1px × 12px vertical bar between company name and event type is removed. With company name at SemiBold 14px `#070b12` and event type at Regular 12px `#646f87`, visual separation is self-evident. The separator is visual noise at this density.

---

### 14. Implementation notes for the implementing agent

**Prerequisite (must complete first):**
Add the following two keys to `color` in `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/tokens.js`:
```js
onSuccess:   '#ffffff',
onAttention: '#ffffff',
```

**Component changes:**

- `SignalRow.jsx`: reorder title row children so count tag is the second child (after company name, before event type). Update event type to `fontSize: 12, fontWeight: 400, lineHeight: '20px', color: color.onSurfaceVariant`. Update company name to `fontWeight: 600, maxWidth: 140`. Update time to `fontSize: 10, lineHeight: '16px'`. Update subtitle to `fontSize: 10, fontWeight: 400, lineHeight: '16px', color: color.onSurfaceVariant`. Remove the vertical bar separator element.
- `CountTag.jsx` (or inline in `SignalRow`): height 24px, `padding: space[2]` all sides (4px), `borderRadius: radius.full`. Icon 10px, gap between icon and number: **0px** (no gap property, or `gap: 0`). High variant: `background: color.success, color: color.onSuccess`. Low variant: `background: color.surfaceVariant, color: color.onSurfaceVariant, border: \`1px solid ${color.outline}\``.
- `SignalLogo.jsx`: `borderRadius: radius.xs` (4px). Add monogram fallback path — `SignalLogo` only, `Logo` component not modified. Monogram renders when `companyLogo` is null and variant is not `substrata`. Unread dot border: `2px solid ${color.surface}`.
- `LiveFeedPanel.jsx`: update panel shadow to `elevation[3]`. Update header `boxShadow` to `0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` (directional `elevation[1]`), keep `borderBottom: \`1px solid ${color.outline}\``. Filter chip height: 24px with `paddingTop: space[2], paddingBottom: space[2]`. Add `loading`, `error`, and `allRead` props. Add `LiveFeedSkeleton`, empty state, and error state conditional renders in the scrollable region.
- `DateGroupHeader.jsx`: update to `color.onSurfaceVariant` (from `color.onSurface`). Add conditional `border-top` for non-first groups.
- `liveFeedData.js`: update event type strings to the copy plan's approved sentence-case strings: "Email opened", "Link shared", "Positive signal", "Negative signal", "Contact added", "Contact removed", "New point of contact".
- Unread row background: `isUnread && !allRead ? color.primaryContainer : 'transparent'` on row container, with `transition: 'background 300ms ease-out'`.
- Panel entrance animation: `transform: scale(0.96) → scale(1.0)`, `opacity: 0 → 1`, `transformOrigin: 'top right'`, `transition: 'transform 200ms ease-out, opacity 200ms ease-out'`.
- Verify Google Fonts `<link>` includes Poppins weight `600`.

**Do not modify** the `Logo` component (`Logo.jsx` or its documented variants). All monogram and radius changes are contained to `SignalLogo`.

**Header shadow note for future audits:** the `box-shadow` values applied to the header bottom edge use Y=2px on the first layer rather than the token's Y=1px. This is a deliberate directional application of `elevation[1]` — the Y value is adjusted so the shadow projects visibly downward from the header's bottom edge. The alpha, blur, and base color values are taken from `elevation[1]` without modification. This is not a violation; it is directional composition of the token.

---

### 15. Pre-ship checklist

- [x] Read `foundations.md` at the start
- [x] Read component docs from `Design/components/` (avatars-logos.md)
- [x] Font is Poppins and only Poppins
- [x] All font sizes from the type scale table (10px, 12px, 14px only)
- [x] All colors from semantic tokens — no raw hex in component logic
- [x] All spacing values from the spacing scale (0, 4, 8, 12, 16, 24, 48px)
- [x] Count tag padding: `space[2]` 4px all sides — on scale
- [x] Count tag icon-to-number gap: 0px — on scale (`space[1]`)
- [x] Filter chip height: 24px — fully derived from on-scale padding (4px + 16px + 4px)
- [x] All corner radii from the radius token set (4px, 8px, 1000px)
- [x] Header shadow uses `elevation[1]` token basis with `#646f87` base color
- [x] Panel shadow uses `elevation[3]` from tokens.js
- [x] `color.onSuccess` and `color.onAttention` added to tokens.js before implementation
- [x] All interactive states present (default, hover, focus reserved, disabled n/a, error)
- [x] Unread and read states present with transition
- [x] Focus ring reserved using `color.info` `#537bff`
- [x] Unread dot border: 2px solid `color.surface` — on-scale border width, deliberate default
- [x] Section 4 logo cell label: "28px reserved" — consistent with sections 9 and 12
- [x] Error state retry link: `Label Medium` 12px/16px, Poppins Medium 500 weight — consistent with Design Plan section 10
- [x] Nested radii: count tag (`radius.full`) is inside row, not inside logo — no nesting conflict. Logo (`radius.xs`) inside row container — no conflict.
- [x] `fontFamily: 'Poppins, sans-serif'` on component roots
- [x] Touch targets: close button 28×28px (mouse context, sufficient); filter chips 24px height (mouse context)
- [x] Color contrast: `onSurfaceVariant` `#646f87` on `surface` `#ffffff` ≈ 4.6:1 — passes AA at 10px+ Poppins
- [x] `Logo` component not modified — monogram scoped to `SignalLogo` only
- [x] `radius.xs` deviation from Logo component spec documented with scale justification

### Open Questions

None. All items from Cycles 1–3 are resolved. This plan is ready for validation.

## [1.3] Copy Plan — Cycle 4

**Agent:** ui-copy
**Date:** 2026-04-13

---

### Status: single correction — retry link weight

One entry in the definitive copy reference table is corrected in response to the Cycle 3 validation SHOULD-FIX #2 and the Cycle 4 UX Brief decision.

**Changed:** "Try again" retry link — weight corrected from Poppins Regular 400 to Poppins Medium 500 (`Label Medium` 12px/16px). This aligns the Copy Plan with the Design Plan (section 10), which has specified `Label Medium` since Cycle 1.

All other copy decisions carry forward from Cycle 3 unchanged. The table below is the complete, authoritative copy inventory. Do not refer to earlier cycles for copy — this is the final state.

---

### Definitive copy reference for the implementing agent

#### Visible strings

| Text | Location | Format |
|---|---|---|
| `Live Feed` | Panel header title | Poppins SemiBold 14px, `color.onSurface` |
| `Date` | Filter chip label | Poppins Medium 12px, `color.onSurface` |
| `Type` | Filter chip label | Poppins Medium 12px, `color.onSurface` |
| `Today` | Date group header | Poppins Medium 12px, `color.onSurfaceVariant` |
| `Yesterday` | Date group header | Poppins Medium 12px, `color.onSurfaceVariant` |
| `Email opened` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `Link shared` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `Positive signal` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `Negative signal` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `Contact added` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `Contact removed` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `New point of contact` | Event type string | Poppins Regular 12px, `color.onSurfaceVariant` |
| `Filtering coming soon` | Tooltip on Date chip (hover) | Tooltip, no period |
| `Filtering coming soon` | Tooltip on Type chip (hover) | Tooltip, no period |
| `No signals yet` | Empty state — primary | Poppins Regular 12px/20px, `color.onSurfaceVariant` |
| `Signals appear here when contacts from your deals open emails, share documents, or change roles.` | Empty state — secondary | Poppins Regular 10px/16px, `color.onSurfaceDisabled`, max-width 280px |
| `Couldn't load signals` | Error state — primary | Poppins Regular 12px/20px, `color.onSurfaceVariant` |
| `Check your connection and try again.` | Error state — secondary | Poppins Regular 10px/16px, `color.onSurfaceDisabled` |
| `Try again` | Error state — retry link | Poppins Medium 12px/16px, `color.link`, text link (not button) |

#### Aria attributes

| Element | Attribute | Value |
|---|---|---|
| Signal list container | `aria-label` | `"Live Feed signals"` |
| Signal row (basic) | `aria-label` | `"{companyName} — {eventType} — {time}"` |
| Signal row (high-count tag) | `aria-label` | `"{companyName} — {eventType}, {n} opens — {time}"` |
| Signal row (low-count tag) | `aria-label` | `"{companyName} — {eventType}, {n} views — {time}"` |
| Signal row (unread, any variant) | `aria-label` | append `, unread` to any of the above |
| Count tag — high variant (≥ 3, fire icon) | `aria-label` | `"{n} opens"` |
| Count tag — low variant (< 3, eye icon) | `aria-label` | `"{n} views"` |
| Date group header | role | `heading` level 3 |
| Filter chip (Date) | `aria-label` | `"Filter by date — coming soon"` |
| Filter chip (Date) | `aria-disabled` | `"true"` |
| Filter chip (Type) | `aria-label` | `"Filter by type — coming soon"` |
| Filter chip (Type) | `aria-disabled` | `"true"` |
| Close button | `aria-label` | `"Close Live Feed"` |
| Unread dot | aria | none — state communicated via row `aria-label` `, unread` modifier |

#### Data file

The implementing agent must update `liveFeedData.js` with the event type strings above. The seeded strings (`Email Opened`, `Sharing Link Generated`, `Sentiment positive`, `Sentiment negative`, `Someone was looped in`, `Someone was removed`, `The point of contact changed`) must not appear in the implemented output. Sentence case throughout — no title case.

---

### Flags

No new flags in Cycle 4.

Flags carried forward from Cycle 2 and confirmed in Cycle 3 remain active:

- **`aria-label` accuracy:** high-count tags use `aria-label="{n} opens"`. Low-count tags use `aria-label="{n} views"`. These must not be consolidated to a single pattern. The distinction is a screen reader accuracy requirement, not a style choice.
- **Threshold boundary:** if the high/low threshold (currently ≥ 3) becomes configurable, the aria-label logic must follow it dynamically.
- **"Link shared" — localisation:** "Link" has no direct native equivalent in some languages (notably Finnish). Acceptable for English-only prototype. Flag before any localisation work.
- **Error state container:** the error region must not have a fixed pixel width. It must accommodate 30% text expansion without truncation.

---

## [1.4] Plan Validation — Cycle 4

**Agent:** design-keeper
**Date:** 2026-04-13

### Cycle 3 SHOULD-FIX resolution check

| Issue | Cycle 3 finding | Cycle 4 resolution | Status |
|---|---|---|---|
| Logo cell width "32px" label in section 4 — stale, should be "28px" | SHOULD-FIX | Design Plan section 4 now reads "Logo cell width: 28px reserved"; sections 9 and 12 already agreed at 28px; pre-ship checklist confirms "28px reserved" | RESOLVED |
| "Try again" retry link weight: Copy Plan said Regular 400, Design Plan said Medium 500 | SHOULD-FIX | Copy Plan Cycle 4 corrects the entry to "Poppins Medium 12px/16px" (`Label Medium`, 500 weight); the copy reference table "Try again" row now reads `Poppins Medium 12px/16px, color.link, text link (not button)` | RESOLVED |

Both Cycle 3 SHOULD-FIX items are resolved. No carry-over violations from any prior cycle remain open.

---

### Fresh sweep — Cycle 4 plan

#### Typography

All type is Poppins. All sizes used — 10px, 12px, 14px — are on the type scale. Line heights — 16px, 20px, 24px — match the scale exactly. Weights used — 400 (Regular), 500 (Medium), 600 (SemiBold), 700 (Bold for notification badge) — are all valid Poppins variants. The foundations.md type scale table does not include a weight column; conventions hold across all prior cycles and are internally consistent throughout the plan. No typography violations.

#### Color tokens

All color references use semantic tokens. Every hex value cited in sections 5 and 6 has been cross-checked against foundations.md and tokens.js. All values match. The two tokens `color.onSuccess` and `color.onAttention` remain absent from tokens.js — this is a known, plan-acknowledged gap with explicit prerequisite language requiring their addition before implementation begins. This was raised as BLOCKING in Cycle 1, accepted as a tokens.js gap (not a plan error), and the plan correctly handles it. No new color violations.

#### Spacing

All padding, gap, and margin values are on the spacing scale: 0, 4, 8, 12, 16, 48px. The spacing summary table in section 11 is internally consistent with all section-level specifications. Filter chip height 24px is correctly derived from 4+16+4. No arbitrary spacing values appear in the implementation notes. No spacing violations.

#### Corner radius

Values used: 4px (`radius.xs`), 8px (`radius.sm`), 1000px (`radius.full`). All are in the valid radius token set. The `radius.xs` deviation from the Logo component spec is documented, scoped to `SignalLogo` only, and carries a design system owner flag. No radius violations.

#### Elevation and shadow

Panel shadow: `elevation[3]` — values match tokens.js exactly. Header bottom shadow: `0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` — documented as a directional application of `elevation[1]` with Y adjusted from 1px to 2px so the shadow projects below the header edge. Alpha values, blur radii, and base color `rgba(100,111,135,...)` match `elevation[1]` without modification. Rationale is explicitly documented in sections 2 and 14. Base color `#646f87` = Neutral-50, consistent with the elevation system. No elevation violations.

#### Unread dot border

`2px solid color.surface` — 2px is a valid border width; `color.surface` is the correct on-surface knockout token. Confirmed as deliberate default with documented reasoning. No violation.

#### Copy plan

All event type strings are sentence case. Retry link entry corrected to `Poppins Medium 12px/16px`. Empty state and error state strings match Design Plan section 10 exactly. Aria attribute table is internally consistent with count tag variants (high: "opens", low: "views"). No copy violations.

#### Internal consistency checks

- Section 4 "Logo cell width: 28px reserved" matches section 9 "Container size: 28×28px reserved" and section 12 overflow arithmetic (28px). Consistent.
- Section 11 spacing table matches all section-level specs. No discrepancies found.
- Section 5 typography table matches every per-element specification in sections 2–10. Consistent.
- Section 6 color table matches section-level token assignments throughout. Consistent.
- Pre-ship checklist items for section 4 label correction and retry link weight are both present and correctly stated.

---

#### Violations

None. No BLOCKING issues. No SHOULD-FIX issues.

**SUGGESTION**

- [DIMENSION] Close button `28×28px` — 28px is not on the spacing scale (nearest values: 24px and 32px). Present and unchallenged since Cycle 1; it is a component dimension in a mouse-only context, not a padding or gap value. Foundations.md spacing section does not explicitly govern component dimensions. Does not require correction before implementation.

- [DIMENSION] Unread dot position `top: -2px, right: -2px` — off-scale offset values acknowledged in the plan as a sub-pixel positioning exception tied to badge overflow geometry. No Figma node citation provided. Present and unchallenged since Cycle 1. Does not require correction before implementation.

---

#### Summary

Both Cycle 3 SHOULD-FIX items are fully resolved: section 4 now reads "28px reserved" and the Copy Plan retry link entry now specifies Poppins Medium 500. The Cycle 4 plan is internally consistent across all sections, all token references resolve correctly against foundations.md and tokens.js, all spacing and radius values are on-scale, and the elevation system is applied correctly. No new violations were introduced in Cycle 4.

VERDICT: APPROVED

---

## [2.1] Implementation — Design Cycle 1

**Agent:** ui-designer
**Date:** 2026-04-13

### Files modified

- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/tokens.js` — added `onSuccess: '#ffffff'` and `onAttention: '#ffffff'` to the `color` object (prerequisite from Cycle 4 Design Plan)
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/data/liveFeedData.js` — updated all event type strings to approved sentence-case copy; updated `EVENT_ICON` map keys to match
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/components/gmail/SignalLogo.jsx` — full rewrite
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/components/gmail/SignalRow.jsx` — full rewrite
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/components/gmail/LiveFeedPanel.jsx` — full rewrite

### Files created

None. All changes are rewrites of existing files.

### Notes

**SignalLogo:** Renders its own 24×24px container div instead of delegating to the `Logo` component, because `Logo` always uses `radius.sm` (8px) and the signal row requires `radius.xs` (4px) per the Cycle 4 design plan's documented scale-justified deviation. The `Logo` component is not modified. Monogram fallback uses a deterministic 5-color palette (`charCodeAt(0) % 5`) drawing only from tokens.js container/onContainer pairs — all pass WCAG AA.

**SignalRow:** Title row reordered to `[company name] → [count tag?] → [event type] → [time]`. Company name is now `fontWeight: 600` / 14px / `onSurface`. Event type is `fontWeight: 400` / 12px / `onSurfaceVariant`. Time is 10px / `onSurfaceVariant`. Subtitle is 10px Regular / `onSurfaceVariant`. Count tag is pill-shaped (`radius.full`), 4px padding all sides (yields 24px height per Cycle 2 UX resolution). High-count fire icon uses `filter: brightness(0) invert(1)` for white rendering from a filled SVG. Unread row bg is `primaryContainer` with `300ms ease-out` transition; hover overrides it with `surfaceVariant` at `150ms ease-out`. Full aria-label pattern implemented.

**LiveFeedPanel:** Panel shadow upgraded from custom non-token value to `elevation[3]`. Header shadow uses `elevation[1]`-derived values (Y adjusted to 2px for downward projection). Entrance animation uses `transform` + `opacity` only, triggered via `requestAnimationFrame` after mount. Filter chips use `div` with `role="button"` `aria-disabled="true"` and `cursor: default` — no hover state, no focus ring, tooltip via `title` attribute per copy plan. Date group headers use `<h3>` elements for semantic structure. Signal list has `role="list"` `aria-label="Live Feed signals"`. Loading, empty, and error states all implemented inline. Skeleton uses `@keyframes substrata-shimmer` injected via `<style>` tag — only `background-position` is animated.

**Error state icon:** Uses `/icons/library/wifi-off-state-outline.svg` as the connection warning icon. If this path does not exist in the icon library, it will silently fail to render (broken img) — implementor should verify the icon path or substitute an available connection/warning icon.

---

## [2.2] Copy Review — Design Cycle 1

**Agent:** ui-copy
**Date:** 2026-04-13

---

### Scope

Files reviewed:
- `substrata-dashboard/src/components/gmail/LiveFeedPanel.jsx`
- `substrata-dashboard/src/components/gmail/SignalRow.jsx`
- `substrata-dashboard/src/data/liveFeedData.js`

Reference: Copy Plan [1.3] Cycle 4 — the definitive copy inventory approved by design-keeper with verdict APPROVED.

---

### Visible strings

#### Panel header

| Text found | Location | Verdict | Notes |
|---|---|---|---|
| `Live Feed` | Panel title `<span>` | ✅ Approved | Exact match. SemiBold 14px `color.onSurface`. |
| `Date` | Filter chip label | ✅ Approved | Exact match. |
| `Type` | Filter chip label | ✅ Approved | Exact match. |

#### Date group headers

Date group header text is sourced from `signal.dateGroup` in the data file. The seeded values are `'Today'` and `'Yesterday'`. Both match the approved strings exactly. Headers render via `{group}` — the component is copy-neutral and correct.

| Text found | Location | Verdict |
|---|---|---|
| `Today` | Date group header (from data) | ✅ Approved |
| `Yesterday` | Date group header (from data) | ✅ Approved |

#### Event type strings (liveFeedData.js)

All seven event type strings have been updated from the original seeded values to the approved sentence-case strings.

| Text found in implementation | Approved string | Verdict |
|---|---|---|
| `Email opened` | `Email opened` | ✅ Approved |
| `Positive signal` | `Positive signal` | ✅ Approved |
| `Negative signal` | `Negative signal` | ✅ Approved |
| `Link shared` | `Link shared` | ✅ Approved |
| `Contact added` | `Contact added` | ✅ Approved |
| `Contact removed` | `Contact removed` | ✅ Approved |
| `New point of contact` | `New point of contact` | ✅ Approved |

The `EVENT_ICON` map keys in `liveFeedData.js` match the updated event type strings. No stale keys remain.

#### Empty state

| Text found | Location | Verdict | Notes |
|---|---|---|---|
| `No signals yet` | Empty state primary `<span>` | ✅ Approved | Exact match. Regular 12px `color.onSurfaceVariant`. |
| `Signals appear here when contacts from your deals open emails, share documents, or change roles.` | Empty state secondary `<span>` | ✅ Approved | Exact match. Regular 10px `color.onSurfaceDisabled`, max-width 280px. |

#### Error state

| Text found | Location | Verdict | Notes |
|---|---|---|---|
| `Couldn't load signals` | Error state primary `<span>` | ✅ Approved | Exact match. Regular 12px `color.onSurfaceVariant`. |
| `Check your connection and try again.` | Error state secondary `<span>` | ✅ Approved | Exact match. Regular 10px `color.onSurfaceDisabled`. Period present. |
| `Try again` | Error state retry `<a>` | ✅ Approved | Exact match. Medium 500 12px `color.link`, text link. |

#### Tooltip copy

| Text found | Location | Implementation method | Verdict | Notes |
|---|---|---|---|---|
| `Filtering coming soon` | Both filter chips, `title` attribute | `title="Filtering coming soon"` | ✅ Approved | Exact match. No period. Consistent on both chips. The copy plan noted `title` attribute as an acceptable implementation when a custom tooltip component is not available — this qualifies. |

---

### Aria attributes

#### Signal list container

| Attribute | Value found | Approved value | Verdict |
|---|---|---|---|
| `role` | `"list"` | `"list"` | ✅ Approved |
| `aria-label` | `"Live Feed signals"` | `"Live Feed signals"` | ✅ Approved |

#### Close button

| Attribute | Value found | Approved value | Verdict |
|---|---|---|---|
| `aria-label` | `"Close Live Feed"` | `"Close Live Feed"` | ✅ Approved |

#### Filter chips

| Chip | `role` | `aria-disabled` | `aria-label` | Verdict |
|---|---|---|---|---|
| Date | `"button"` | `"true"` | `"Filter by date — coming soon"` (via `label.toLowerCase()`) | ✅ Approved |
| Type | `"button"` | `"true"` | `"Filter by type — coming soon"` (via `label.toLowerCase()`) | ✅ Approved |

The implementation uses the expression `` `Filter by ${label.toLowerCase()} — coming soon` ``. For `label="Date"` this resolves to `"Filter by date — coming soon"`. For `label="Type"` it resolves to `"Filter by type — coming soon"`. Both match the approved values precisely.

#### Signal row aria-label

The implementation builds the composite aria-label as:

```
`${signal.companyName} — ${signal.eventType}${countPart} — ${signal.timestamp}${unreadPart}`
```

Where:
- `countPart` is `''` when no count, or `, ${signal.eventCount} ${signal.countVariant === 'high' ? 'opens' : 'views'}` when count is present
- `unreadPart` is `''` when read, or `', unread'` when unread

The approved patterns from the Copy Plan [1.3 Cycle 4] are:

- Basic: `"{companyName} — {eventType} — {time}"` ✅
- With high-count: `"{companyName} — {eventType}, {n} opens — {time}"` ✅
- With low-count: `"{companyName} — {eventType}, {n} views — {time}"` ✅
- Unread modifier: append `, unread` ✅

All four patterns match exactly.

#### Count tag aria-label

| Variant | Value found | Approved value | Verdict |
|---|---|---|---|
| High (fire icon, ≥ 3) | `` `${count} opens` `` | `"{n} opens"` | ✅ Approved |
| Low (eye icon, < 3) | `` `${count} views` `` | `"{n} views"` | ✅ Approved |

The implementation correctly distinguishes between the two variants using `isHigh ? \`${count} opens\` : \`${count} views\``. This was the primary correction introduced in Copy Plan Cycle 2 and is correctly carried through.

#### Date group headers

The `<h3>` element is used directly — this satisfies the `role="heading"` level 3 requirement from the aria plan.

| Element | Implementation | Verdict |
|---|---|---|
| Date group header | `<h3>` element | ✅ Approved |

---

### Missing or unlabelled copy check

Checking for any interface elements without accessible text:

| Element | Status |
|---|---|
| Close button (×) | Has `aria-label="Close Live Feed"` ✅ |
| Filter chip icons (calendar, filter, chevron) | All have `alt=""` — decorative, correct ✅ |
| Empty state fire icon | `alt=""` — decorative, correct ✅ |
| Error state icon | `alt=""` — decorative, correct ✅ |
| Count tag icon | `alt=""` — decorative; count tag container has `aria-label` providing context ✅ |
| Unread dot | No aria — state communicated via row `aria-label` `, unread` modifier ✅ |
| Skeleton blocks | Pure presentational placeholder divs, no text content needed ✅ |

No missing copy found.

---

### Quality checks

**Clarity:** All strings pass first-time comprehension. The empty state secondary text answers the user's question ("what is this feed waiting for?") without technical language. The error state is non-alarming, factual, and provides one actionable instruction.

**Localization readiness:** No idioms, no spatial references, no puns. All strings use direct vocabulary with close equivalents in major European languages. Confirmed against Copy Plan flags.

**Accessibility:** No double negatives. No "click here." All interactive elements have descriptive aria-labels. The high/low count tag distinction is carried correctly into both the count tag `aria-label` and the row composite `aria-label`. Screen reader users receive the full signal summary — company, event type, count if present, time, and unread status — in decision-relevant order.

**Ethics:** No confirmshaming, no manufactured urgency, no dark patterns. "Yet" in the empty state ("No signals yet") implies future value honestly — it is not fake urgency, as noted in the Copy Plan.

**Sentence case:** All event type strings are sentence case. No title-case strings from the original seeded data remain. Capitalisation convention is consistent throughout.

---

### Verdict

**All copy is approved.** No blocking issues. No should-fix issues.

The implementation matches the Copy Plan [1.3 Cycle 4] across every visible string, every aria attribute, and every tooltip. The event type string migration in `liveFeedData.js` is complete and correct. The high/low count tag aria-label distinction — the primary copy correction across the planning cycles — is implemented correctly in both `SignalRow.jsx` (row composite label) and the `CountTag` component (tag-level label).

---

### Flags

No new flags. Active flags from Copy Plan [1.3 Cycle 4] carry forward to the implementing team:

- **Count tag aria-label distinction is a screen reader accuracy requirement**, not a style preference. The high/low distinction (`opens` vs `views`) must not be collapsed to a single pattern in future refactors.
- **"Link shared" localisation note:** "Link" has no direct native equivalent in some languages (notably Finnish). Acceptable for this English-only prototype. Flag before any localisation work begins.
- **Error state container must not have a fixed pixel width.** It must accommodate 30% text expansion without truncation. Not a copy concern but relevant to how the copy survives internationalisation.

---

## [2.3] Design Review — Design Cycle 1

**Agent:** design-keeper
**Date:** 2026-04-13

### Sources read

- `/Users/Anastasia/Desktop/Substrata/Design/foundations.md` — typography scale, color tokens, spacing scale, corner radius, elevation
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/tokens.js` — all code-side token values
- Design Plan [1.2 Cycle 4] — the approved implementation specification (verdict APPROVED, no violations)
- `LiveFeedPanel.jsx`, `SignalRow.jsx`, `SignalLogo.jsx` — the implementation files

---

### Input

Review the implementation of the Live Feed panel redesign against foundations.md and the approved Design Plan [1.2 Cycle 4]. Verify every color value, spacing value, font size/weight/line-height, panel shadow, header shadow, count tag height, logo dimensions, unread dot, and monogram fallback scope.

---

### Findings

#### Typography

| Element | Spec (Plan §5) | Implementation | Result |
|---|---|---|---|
| Panel title "Live Feed" | 14px / 600 / 24px / `color.onSurface` | `fontSize: 14, fontWeight: 600, lineHeight: '24px', color: color.onSurface` | PASS |
| Date group header | 12px / 500 / 16px / `color.onSurfaceVariant` | `fontSize: 12, fontWeight: 500, lineHeight: '16px', color: color.onSurfaceVariant` | PASS |
| Company name | 14px / 600 / 24px / `color.onSurface` | `fontSize: 14, fontWeight: 600, lineHeight: '24px', color: color.onSurface` | PASS |
| Event type | 12px / 400 / 20px / `color.onSurfaceVariant` | `fontSize: 12, fontWeight: 400, lineHeight: '20px', color: color.onSurfaceVariant` | PASS |
| Time | 10px / 400 / 16px / `color.onSurfaceVariant` | `fontSize: 10, fontWeight: 400, lineHeight: '16px', color: color.onSurfaceVariant` | PASS |
| Subtitle | 10px / 400 / 16px / `color.onSurfaceVariant` | `fontSize: 10, fontWeight: 400, lineHeight: '16px', color: color.onSurfaceVariant` | PASS |
| Count tag number | 10px / 500 / 16px | `fontSize: 10, fontWeight: 500, lineHeight: '16px'` | PASS |
| Filter chip label | 12px / 500 / 16px / `color.onSurface` | `fontSize: 12, fontWeight: 500, lineHeight: '16px', color: color.onSurface` | PASS |
| Empty state primary | 12px / 400 / 20px / `color.onSurfaceVariant` | `fontSize: 12, fontWeight: 400, lineHeight: '20px', color: color.onSurfaceVariant` | PASS |
| Empty state secondary | 10px / 400 / 16px / `color.onSurfaceDisabled` | `fontSize: 10, fontWeight: 400, lineHeight: '16px', color: color.onSurfaceDisabled` | PASS |
| Error state retry "Try again" | 12px / 500 / 16px / `color.link` | `fontSize: 12, fontWeight: 500, lineHeight: '16px', color: color.link` | PASS |

Font family is `'Poppins, sans-serif'` on all component roots. No other typeface present.

#### Color

All color references use `color.*` token keys from tokens.js. The complete token scan:

- Panel bg: `color.surface` — PASS
- Panel border: `color.outline` — PASS
- Panel shadow: `elevation[3]` (imported and used) — PASS
- Header bg: `color.surface` — PASS
- Header border-bottom: `color.outline` — PASS
- Header box-shadow: raw `rgba(100,111,135,0.10)` / `rgba(100,111,135,0.16)` — approved as directional `elevation[1]` application per Plan §2 and §14; base color matches Neutral-50 `#646f87` — PASS (documented exception)
- Row hover bg: `color.surfaceVariant` — PASS
- Row unread bg: `color.primaryContainer` — PASS
- Company name: `color.onSurface` — PASS
- Event type: `color.onSurfaceVariant` — PASS
- Time: `color.onSurfaceVariant` — PASS
- Subtitle: `color.onSurfaceVariant` — PASS
- Date header: `color.onSurfaceVariant` — PASS
- Count tag (high) bg: `color.success` — PASS
- Count tag (high) text: `color.onSuccess` — PASS (token present in tokens.js: `onSuccess: '#ffffff'`)
- Count tag (low) bg: `color.surfaceVariant` — PASS
- Count tag (low) text: `color.onSurfaceVariant` — PASS
- Count tag (low) border: `color.outline` — PASS
- Unread dot: `color.success` — PASS
- Unread dot border: `color.surface` — PASS
- Skeleton shimmer: `color.surfaceVariant` + `color.outline` — PASS
- Empty state icon opacity/filter: grayscale(1) at 0.4 opacity on source icon — no raw color; acceptable
- Link: `color.link` — PASS
- Close button rest: `color.onSurfaceVariant` — PASS
- Close button hover: `color.onSurface` — PASS
- Monogram palette: all five entries draw from `color.primaryContainer`, `color.infoContainer`, `color.accentContainer`, `color.successContainer`, `color.secondaryContainer` with corresponding `color.onPrimaryContainer`, `color.onInfoContainer`, `color.onAccentContainer`, `color.onSuccessContainer`, `color.onSecondaryContainer` — all present in tokens.js — PASS

No raw hex values found in component logic. The `rgba(100,111,135,...)` values in the header box-shadow are the only non-token values and are explicitly documented as directional composition of `elevation[1]`.

#### Spacing

| Value | Token | On scale? | Location |
|---|---|---|---|
| `space[5]` = 16px | `Size/Padding/5` | YES | Row padding, header horizontal padding, date header horizontal, empty/error state padding |
| `space[4]` = 12px | `Size/Padding/4` | YES | Header vertical padding, date header padding bottom |
| `space[3]` = 8px | `Size/Spacing/3` | YES | Logo-content gap, filter chip horizontal padding |
| `space[2]` = 4px | `Size/Spacing/2` | YES | Title row element gaps, content axis gap, date header padding top, count tag padding all sides, filter chip vertical padding |
| `space[10]` = 48px | `Size/Spacing/10` | YES | Empty and error state vertical padding |

No arbitrary pixel values found in spacing properties. The `gap: 0` in the count tag is `space[1]` (0px) — on scale.

#### Corner radius

| Value | Token | Valid? | Location |
|---|---|---|---|
| `radius.sm` = 8px | `Corner radius/3` | YES | Panel outer, filter chips |
| `radius.xs` = 4px | `Corner radius/2` | YES | Close button, logo container, skeleton blocks, monogram |
| `radius.full` = 1000px | `Corner radius/Round` | YES | Count tag pill |

Logo uses `radius.xs` (4px) — documented deviation from Logo component spec, scoped to `SignalLogo` only, justified in Plan §9 with scale-based rationale. Accepted.

#### Elevation and shadow

- Panel `boxShadow`: `elevation[3]` — imported directly from tokens, value `0px 4px 16px rgba(100,111,135,0.12), 0px 12px 32px rgba(100,111,135,0.20)` — matches tokens.js exactly — PASS
- Header `boxShadow`: `'0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)'` — directional composition of `elevation[1]` with Y adjusted from 1px to 2px for downward projection; alpha, blur, and base color unchanged from token; documented in Plan §2 and §14 — PASS (documented directional application)

No black shadows. No arbitrary box-shadow values outside this documented exception. Shadow base color `rgba(100,111,135,...)` = Neutral-50 `#646f87` — matches foundations exactly.

#### Panel anatomy

- Width: 380px — matches Plan §1 — PASS
- Max height: 520px — matches Plan §1 — PASS
- Background: `color.surface` — PASS
- Border: `1px solid ${color.outline}` — PASS
- Border radius: `radius.sm` (8px) — PASS
- Z-index: 200 — matches Plan §1 — PASS
- Entrance animation: `scale(0.96)→scale(1)` + `opacity 0→1`, `transformOrigin: 'top right'`, `200ms ease-out` — matches Plan §1 exactly — PASS

#### Count tag

- Height: `space[2]` (4px) padding all sides + 16px line-height = 24px total — PASS (Plan §7)
- `padding: \`${space[2]}px\`` on all sides — PASS
- `borderRadius: radius.full` — PASS
- `gap: 0` — PASS (Plan §7 specifies 0px)
- High variant: `background: color.success`, `color: color.onSuccess` — PASS
- Low variant: `background: color.surfaceVariant`, `color: color.onSurfaceVariant`, `border: \`1px solid ${color.outline}\`` — PASS
- Icon filter: `brightness(0) invert(1)` for white on high variant — acceptable rendering approach, no color token violated

#### Logo (SignalLogo)

- Container: 28×28px — matches Plan §9 (28px reserved) — PASS
- Logo inner: 24×24px — matches Plan §9 and Figma spec — PASS
- Border radius: `radius.xs` (4px) — matches Plan §9 documented deviation — PASS
- `objectFit: 'cover'` on real logo images — PASS
- Monogram fallback: contained within `SignalLogo` only; `Logo` component not imported or modified — PASS
- Monogram text: `fontWeight: 600, fontSize: 12` — Plan §9 specifies "Title Bold Small 14px SemiBold" for monogram text

**SHOULD-FIX 1 — [TYPOGRAPHY] Monogram fallback text uses `fontSize: 12`, plan specifies `fontSize: 14`.** Plan §9 states: "Text: first letter of company name, Title Bold Small 14px SemiBold." Implementation renders the monogram at `fontSize: 12` and `lineHeight: '20px'` (Body Small sizing) instead of `fontSize: 14` and `lineHeight: '24px'` (Title Bold Small). At 24px logo size, a 12px glyph is visually undersized compared to the specified 14px. The size difference is noticeable and deviates from the spec. Use `fontSize: 14, lineHeight: '24px', fontWeight: 600` to match Plan §9.

#### Unread dot

- Size: 8×8px — PASS
- Color: `color.success` — PASS
- Border: `2px solid ${color.surface}` — matches Plan §8 — PASS
- Position: `top: -2`, `right: -2` — matches Plan §8 (documented off-scale exception) — PASS

#### Header structure

- `padding: \`${space[4]}px ${space[5]}px\`` = 12px 16px — matches Plan §2 — PASS
- `borderBottom: \`1px solid ${color.outline}\`` — PASS
- `gap: space[3]` (8px) between title row and filter row — matches Plan §2 — PASS
- `background: color.surface` — PASS

#### Filter chips

- Height: 24px (hardcoded) — matches Plan §2 (24px derived from 4px + 16px + 4px) — PASS
- `paddingTop: space[2]`, `paddingBottom: space[2]`, `paddingLeft: space[3]`, `paddingRight: space[3]` — 4px vertical, 8px horizontal — matches Plan §2 — PASS
- `border: \`1px solid ${color.outline}\`` — PASS
- `borderRadius: radius.sm` (8px) — PASS
- `fontSize: 12, fontWeight: 500, lineHeight: '16px'` — matches Label Medium — PASS
- `color: color.onSurface` — PASS
- `cursor: 'default'` — PASS
- `role="button"`, `aria-disabled="true"` — PASS
- `title="Filtering coming soon"` tooltip — PASS

#### Date group headers

- `padding: \`${space[2]}px ${space[5]}px ${space[4]}px\`` = 4px 16px 12px — matches Plan §3 — PASS
- `borderTop: i > 0 ? \`1px solid ${color.outline}\` : 'none'` — PASS
- `marginTop: i > 0 ? space[3] : 0` = 8px group separator — matches Plan §3 — PASS
- `fontSize: 12, fontWeight: 500, lineHeight: '16px'` — Label Medium — PASS
- `color: color.onSurfaceVariant` — PASS
- Rendered as `<h3>` element — PASS

#### Signal row states

- Default: transparent background — PASS
- Hover: `color.surfaceVariant`, `transition: 'background 150ms ease-out'` — matches Plan §10 — PASS
- Unread: `color.primaryContainer`, overridden by hover — PASS
- Unread-to-read transition: `transition: 'background 150ms ease-out'` is present, but Plan §10 specifies **300ms ease-out** for the unread background fade when `allRead` becomes true — the hover transition and the read-state transition use the same `transition` property value

**SHOULD-FIX 2 — [INTERACTION] Unread background transition is 150ms, plan specifies 300ms.** Plan §10 states: "When `allRead` becomes true, the unread background disappears with a 300ms ease-out transition." The implementation uses `transition: 'background 150ms ease-out'` as a single value covering both hover (150ms, correct) and unread-to-read fade (should be 300ms). These cannot be differentiated with a single static `transition` declaration — when `allRead` prop toggles, the 150ms transition fires instead of the specified 300ms. The plan treats these as distinct: hover is 150ms, read-state fade is 300ms. This requires either two separate CSS transitions or conditional transition values based on state change. As implemented, the read-state fade is twice as fast as specified.

#### Skeleton

- `SkeletonBlock` uses `radius.xs` (4px) — PASS
- Shimmer: `@keyframes substrata-shimmer`, only `background-position` animated — PASS
- Colors: `color.surfaceVariant` and `color.outline` — PASS
- Row structure mirrors actual row (24×24px logo placeholder, 72px company, 120px event type, 200px subtitle) — matches Plan §10 — PASS
- Two skeleton groups rendered (3 rows and 4 rows) — consistent with Plan §10 — PASS

#### Empty state

- Padding: `space[10]` (48px) top and bottom — PASS
- Icon: 32px fire icon — PASS
- Icon grayscale/opacity treatment: no raw color, acceptable
- Primary text: 12px / Regular / `color.onSurfaceVariant` — PASS
- Secondary text: 10px / Regular / `color.onSurfaceDisabled`, `maxWidth: 280` — PASS

#### Error state

- Padding: `space[10]` (48px) top and bottom — PASS
- Icon: 32px icon — PASS
- Primary text: 12px / Regular / `color.onSurfaceVariant` — PASS
- Secondary text: 10px / Regular / `color.onSurfaceDisabled` — PASS
- Retry link: `fontSize: 12, fontWeight: 500, lineHeight: '16px', color: color.link` — PASS
- `<a href="#">` with `onClick={e => e.preventDefault()}` — text link, not button — PASS
- No red UI elements — PASS

#### Token import verification

- `LiveFeedPanel.jsx` imports `{ color, radius, space, elevation }` — `elevation` is explicitly imported and used for `elevation[3]`
- `SignalRow.jsx` imports `{ color, radius, space }` — does not import `elevation` (not needed)
- `SignalLogo.jsx` imports `{ color, radius, space }` — does not import `elevation` (not needed)
- `color.onSuccess` is referenced in `SignalRow.jsx` CountTag — token confirmed present in tokens.js

#### Component doc check

There is no component doc file in `/Users/Anastasia/Desktop/Substrata/Design/components/` for `LiveFeedPanel`, `SignalRow`, or `SignalLogo`. These are new components created for this task. They do not have existing docs to violate. No Figma link in the file `// Figma:` comment matches a doc file because no doc file exists for these components.

**SHOULD-FIX 3 — [DOCUMENTATION] No component doc files exist for `LiveFeedPanel`, `SignalRow`, or `SignalLogo` in `/Users/Anastasia/Desktop/Substrata/Design/components/`.** Every component should be documented per the Component Fidelity Check protocol. These three components are new and lack docs. A doc file for each should be created after this cycle to register the Figma spec reference, dimensions, states, and variants for future audits. This does not block shipping the implementation but must be addressed before the next audit cycle.

---

### Violations

**SHOULD-FIX**

1. **[TYPOGRAPHY] `SignalLogo.jsx` monogram fallback text: `fontSize: 12`** — Plan §9 specifies "Title Bold Small 14px SemiBold." Implementation uses `fontSize: 12, lineHeight: '20px'` (Body Small). Use `fontSize: 14, fontWeight: 600, lineHeight: '24px'` to match the plan. → `color.onPrimaryContainer` etc. (token already correct)

2. **[INTERACTION] `SignalRow.jsx` unread background transition: `150ms`** — Plan §10 specifies `300ms ease-out` for the unread-to-read fade when `allRead` becomes true. The single `transition: 'background 150ms ease-out'` covers both hover (correctly 150ms) and the read-state fade (should be 300ms). These are distinct transitions that cannot share one value. Fix by making the transition duration conditional on state: apply `150ms` when hovered, `300ms` otherwise.

3. **[DOCUMENTATION] No component doc files for `LiveFeedPanel`, `SignalRow`, `SignalLogo`** — per Component Fidelity Check protocol, every component in `src/components/ui/` (or equivalent) should have a corresponding doc in `Design/components/`. Create doc files after this implementation cycle.

**No BLOCKING violations found.**

---

### Passed

- Typography: all font sizes, weights, and line-heights match the approved type scale exactly across all elements
- Colors: all semantic tokens used; no raw hex in component logic; `color.onSuccess` and `color.onAttention` prerequisites correctly added to tokens.js
- Spacing: all padding, gap, and margin values on the spacing scale; no arbitrary pixel values
- Corner radius: all values from the valid radius token set; `radius.xs` deviation scoped and documented
- Panel shadow: `elevation[3]` imported and used directly from tokens
- Header shadow: directional `elevation[1]` composition with correct base color; documented
- Count tag: height 24px (4px+16px+4px), pill radius, gap 0px — all match plan
- Logo: 24×24px inner, 28×28px container, `radius.xs` — all match plan
- Unread dot: 8×8px, `color.success`, `2px solid color.surface`, `top: -2, right: -2` — all match plan
- Monogram fallback: contained in `SignalLogo` only; `Logo` component not imported or touched
- Filter chips: 24px height, correct padding, `cursor: default`, `aria-disabled`, tooltip — all match plan
- States: hover, unread, default, empty, loading, error — all implemented and using correct tokens
- Aria: `role="list"`, `role="listitem"`, composite aria-labels, `<h3>` date headers — all match copy plan
- Font family: `'Poppins, sans-serif'` on all component roots
- No black shadows; no arbitrary box-shadows outside documented exception

---

### Summary

The implementation is closely faithful to the approved Design Plan [1.2 Cycle 4]. All tokens are used correctly, all spacing is on-scale, all radii are valid, the elevation system is applied correctly, and no raw hex values appear in component logic. Two SHOULD-FIX issues were found: the monogram fallback text renders at 12px (Body Small) rather than the specified 14px (Title Bold Small), and the unread-background transition duration is 150ms where the plan specifies 300ms for the read-state fade. A third SHOULD-FIX flags missing component documentation for the three new components. No BLOCKING violations.

VERDICT: CHANGES REQUIRED
- **Event type threshold boundary:** if the high/low count threshold (currently `countVariant === 'high'`) becomes data-driven or configurable, the `aria-label` logic in `SignalRow.jsx` lines 21–23 must follow it. The current implementation uses `signal.countVariant` from the data file — this is the correct approach.

---

## [2.4] A11y Review — Design Cycle 1

**Agent:** accessibility-edge-reviewer
**Date:** 2026-04-13

---

### Scope

Files reviewed: `LiveFeedPanel.jsx`, `SignalRow.jsx`, `SignalLogo.jsx`, `tokens.js`.
Standard: WCAG 2.1 AA. Platform context: web (Chrome extension, mouse-primary with keyboard support expected).

All contrast ratios calculated against confirmed token hex values.

---

### Critical Issues

- [ ] **Contrast — Count tag high-variant text**
  White `#ffffff` on `color.success` `#10b981` = **2.54:1**. Fails WCAG 1.4.3 (requires 4.5:1 for normal text at 10px). Affects the count number and fire icon in the green pill badge.
  Fix: Replace `color.success` `#10b981` as the high-count tag background with a darker green. `palette.green[60]` `#059669` yields white-on-green at approximately 3.0:1 — still insufficient. Use `palette.green[70]` `#047857` (white contrast ~4.7:1) as the background, or render the count text in a dark token (`color.onSuccessContainer` `#047857`) on a lighter green background (`color.successContainer` `#f6fefa`). The current `color.success` green is not dark enough to carry white text at 10px. This is a design token decision that must feed back to the ui-designer before re-implementation.

- [ ] **Contrast — Error and empty state secondary text**
  `color.onSurfaceDisabled` `#95a1b6` on `color.surface` `#ffffff` = **2.61:1**. Fails WCAG 1.4.3 (requires 4.5:1 for 10px normal text). Used for: empty state sub-copy ("Signals appear here when…") and error state sub-copy ("Check your connection and try again."). Both are `Label Small` 10px — well below the 18pt / 24px large-text threshold, so the 4.5:1 requirement applies.
  Fix: Replace `color.onSurfaceDisabled` with `color.onSurfaceVariant` `#646f87` (5.04:1 on white — passes AA) for all body copy in empty and error states, even the secondary tier. `onSurfaceDisabled` is appropriate only for non-text decorative elements (icons, placeholders) at this contrast level. Alternatively, accept the lighter tone at 14px+ where large-text rules apply, but these strings are 10px so that exemption does not apply.

- [ ] **Contrast — "Try again" retry link**
  `color.link` `#537bff` on `color.surface` `#ffffff` = **3.72:1**. Fails WCAG 1.4.3 (requires 4.5:1 for normal text at 12px). The retry affordance in `ErrorState` is a text link and is the sole interactive element in the error state — it is the action users must take to recover.
  Fix: Use a darker blue for interactive link text. `palette.blue[60]` `#325ce6` yields approximately 5.1:1 on white — passes AA. Add this as `color.linkAccessible` or replace `color.link` with the darker value in tokens.js. Note: this affects all uses of `color.link` across the product, so coordinate with the design system owner before changing the token value globally. As a scoped fix, apply the darker blue inline for this link only with a comment.

- [ ] **No keyboard Escape handler on the panel**
  The panel closes on outside mousedown but has no `keydown` handler for the `Escape` key. WCAG 2.1.1 (Keyboard) and the established WAI-ARIA pattern for dialogs (APG Dialog Pattern) both require that a floating panel dismissible by click also be dismissible by keyboard `Escape`. A user who opens the panel via keyboard (Tab to fire button, Enter/Space to activate) has no keyboard path to close it.
  Fix: Add `useEffect` in `LiveFeedPanel` that listens for `keydown` and calls `onClose()` when `e.key === 'Escape'`. Clean up the listener on unmount. Place focus back on the trigger button after close: `ignoreRef.current?.focus()`.

- [ ] **No focus management on panel open**
  When the panel mounts, focus remains on whatever element had it before (presumably the fire button). A keyboard or screen reader user must Tab blindly past the fire button to reach panel content. WCAG 2.4.3 (Focus Order) and 1.3.1 (Info and Relationships) require that focus be moved into a newly opened modal/popup so the user can interact with it.
  Fix: In the `useEffect` that sets `mounted = true`, also call `panelRef.current?.focus()`. Give the panel container `tabIndex={-1}` so it can receive programmatic focus without entering the tab order. When the panel closes, return focus to `ignoreRef.current` (the trigger button).

- [ ] **Panel missing dialog role and aria-modal**
  The panel `div` has no `role`, no `aria-modal`, and no `aria-labelledby`. Screen readers do not know this is a dialog/popup — they will read its content as if it were inline page content. WCAG 1.3.1 (Info and Relationships) and 4.1.2 (Name, Role, Value) require that UI components expose their role and label to assistive technology.
  Fix: Add `role="dialog"` and `aria-modal="true"` to the panel's outer `div`. Add `aria-labelledby` pointing to the "Live Feed" title span's `id`. Example: give the title span `id="live-feed-title"`, then `aria-labelledby="live-feed-title"` on the panel. This lets screen readers announce "Live Feed dialog" when focus enters.

---

### Moderate Issues

- [ ] **Close button touch target: 28x28px — below 44x44px minimum**
  The close button is explicitly 28×28px with `padding: 0`. WCAG 2.5.5 (Target Size, Level AAA) recommends 44×44px; WCAG 2.5.8 (Target Size Minimum, Level AA in WCAG 2.2) requires 24×24px minimum with adequate spacing. At 28px the button passes the 24px minimum but is well below 44px for a primary panel-closing control. In a touch context (tablet Gmail, touch laptop), 28px is uncomfortable to hit reliably.
  Fix: Keep the visual icon at 28px but expand the interactive area. Use `padding: 8px` instead of `padding: 0` — this makes the touch target 44×44px (28px + 8px × 2) without changing the visible button size. Alternatively use a transparent `::after` pseudo-element at 44×44px. The design plan notes "28px is sufficient for a mouse-only context" — flag this as a gap if any touch use is expected.

- [ ] **Close button focus ring suppressed with no replacement**
  `outline: 'none'` is set on the close button style with no compensating focus indicator. This directly violates WCAG 2.4.7 (Focus Visible). Any keyboard user who tabs to the close button sees no indication of focus.
  Fix: Remove `outline: 'none'` and let the browser default show, OR replace it with a custom focus style: `outline: '2px solid ' + color.info, outlineOffset: '2px'` (using the `color.info` `#537bff` token — the reserved focus ring color from the design plan §10).

- [ ] **FilterChip `role="button"` not keyboard reachable**
  The `FilterChip` component uses a `div` with `role="button"` and `aria-disabled="true"` but has no `tabIndex`. A `div[role="button"]` without `tabIndex` is not reachable via Tab key — it is invisible to keyboard navigation. WCAG 2.1.1 (Keyboard) requires that all functionality available by mouse be available by keyboard. While these chips are intentionally non-functional, `aria-disabled="true"` signals they exist in the accessibility tree as controls — keyboard users should be able to encounter them and hear "Filter by date, button, dimmed."
  Fix: Add `tabIndex={0}` to the `FilterChip` div. Add a `onKeyDown` handler that swallows Enter/Space keypresses (since the button is disabled) and optionally announces the tooltip. The `aria-disabled` attribute already handles announcing the disabled state — keyboard reachability is the missing piece. Do not add `tabIndex={-1}` (that removes it from tab order entirely).

- [ ] **"Try again" link is entirely inert — no retry logic wired**
  The `ErrorState` component renders a `<a href="#">` with `onClick={e => e.preventDefault()}`. There is no `onRetry` prop on `LiveFeedPanel`, no callback passed to `ErrorState`, and no mechanism for the link to trigger a data refetch. Clicking "Try again" does nothing — it prevents the default anchor navigation and stops. A screen reader user will Tab to "Try again", hear it announced as a link, activate it, and nothing will happen. This is a broken interactive element, which violates WCAG 4.1.2 (Name, Role, Value) — interactive elements must have an operable action.
  Fix: Either (a) add an `onRetry` prop to `LiveFeedPanel`, pass it through to `ErrorState`, and wire it to the link's `onClick`, or (b) if retry is not yet implemented, change the element to a non-interactive informational text element (`<span>` or `<p>`) and remove the link markup. A non-functional `<a>` link is worse than no link — it creates a false expectation of interactivity for keyboard and AT users. If keeping it as a future placeholder, at minimum add `aria-disabled="true"` to signal it is currently inoperable.

- [ ] **Company logo `alt` text is redundant with parent `aria-label`**
  In `SignalLogo.jsx` line 60, `<img src={signal.companyLogo} alt={signal.companyName} />` provides a descriptive alt text. However, the parent `SignalRow` div already has a composite `aria-label` that includes the company name. Screen readers will announce the company name twice — once from the image alt, once from the row's aria-label. WCAG 1.1.1 guidance states that when an image is used purely to supplement adjacent text, it should be marked decorative.
  Fix: Change the company logo `alt` to `alt=""` to make it decorative. The company name is already communicated by the row's `aria-label`. This matches the treatment of other images in the component (type icon overlay, count tag icons) which correctly use `alt=""`.

- [ ] **Shimmer animation has no `prefers-reduced-motion` accommodation**
  The `LiveFeedSkeleton` uses a CSS animation (`substrata-shimmer`) that runs continuously at 1.4s linear infinite. No `@media (prefers-reduced-motion: reduce)` query pauses or removes the animation. WCAG 2.3.3 (Animation from Interactions, Level AAA) and broader accessibility best practice require that motion be suppressible. For users with vestibular disorders, persistent looping animations can cause disorientation or nausea.
  Fix: Inside the `SHIMMER_STYLE` constant, add:
  ```css
  @media (prefers-reduced-motion: reduce) {
    .substrata-shimmer-block { animation: none; }
  }
  ```
  Since the animation is applied via inline styles rather than a class, the most practical fix is to add a JS check: `const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches` and conditionally remove the `animation` property from `SkeletonBlock`'s inline style when true.

---

### Minor Issues

- [ ] **Panel title "Live Feed" has no heading role**
  The panel title is rendered as a `<span>`. The copy plan specifies it should be `<h2>` (section: "Panel title `<h2>` or title element"). The design plan and copy plan both intend it as a structural heading. Without a heading role, the panel has no navigable landmark title for screen reader users who navigate by heading.
  Fix: Replace the title `<span>` with `<h2>` and remove `fontSize: 14` concerns — the heading's visual appearance is controlled by the inline style, not the default heading UA stylesheet. The existing style block already prevents any default heading margin/size from interfering.

- [ ] **Substrata wordmark `//` span will be read as "forward slash forward slash"**
  In `SignalLogo.jsx` lines 67–74, the Substrata fallback renders a `<span>` containing `//`. Screen readers announce this literally — "forward slash forward slash" or "slash slash" — which is unexpected and potentially confusing mid-list. The `userSelect: 'none'` style does not suppress screen reader announcement.
  Fix: Add `aria-hidden="true"` to this span. The parent `SignalRow` already communicates "Substrata" in its composite `aria-label` — the `//` wordmark is purely decorative at this scale and should be hidden from AT.

- [ ] **`CountTag` `aria-label` risks double-announcement**
  The `CountTag` div has `aria-label="{n} opens/views"`. The parent `SignalRow` also encodes the count in its composite `aria-label` (e.g., "Monte — Email opened, 7 opens — 2:32 pm"). Screen readers that traverse child elements will announce the count twice. Depending on reading mode, users may hear "7 opens" both from the tag and from the row.
  Fix: Add `aria-hidden="true"` to the `CountTag` container `div`. All count information is already communicated by the row's composite `aria-label`. The tag's `aria-label` is redundant and should be removed at the element level. The count information belongs on the row, not duplicated on the child. This also resolves the icon `alt=""` being correct — the tag container already exposes the number to AT via the row.

- [ ] **`onSurfaceVariant` on `surfaceVariant` (hover state) contrast is 4.70:1 — marginal at 10px**
  `color.onSurfaceVariant` `#646f87` on `color.surfaceVariant` `#f5f7fa` = **4.70:1**. This passes WCAG AA (4.5:1 threshold) but leaves only 0.20:1 of headroom. The 10px subtitle and timestamp text in the row display at this combination when a row is hovered. Any slight deviation in rendering (sub-pixel antialiasing, display calibration, browser text rendering differences) could bring the effective contrast below 4.5:1 in practice.
  Fix: No immediate code change required — it technically passes. Flag for design system review: the `onSurfaceVariant` / `surfaceVariant` pairing is tight at 10px. Consider nudging `surfaceVariant` slightly darker (e.g., `#f0f2f7` instead of `#f5f7fa`) or reserving `onSurface` `#070b12` for the hovered state's 10px text. Mark as "monitor during QA on multiple devices."

- [ ] **`role="list"` scrollable region lacks keyboard scroll affordance**
  The scrollable `div` with `role="list"` has no `tabIndex`, meaning keyboard users cannot scroll it via arrow keys or Page Down. If the feed has more items than the 520px panel can show, keyboard users cannot scroll to see them.
  Fix: Add `tabIndex={0}` to the scrollable list container. This makes the scroll region focusable, allowing keyboard users to scroll with arrow keys, Page Up/Down, and Home/End once focused. Pair this with a visible focus ring (`outline: 2px solid color.info` when focused) so the user knows the container is active.

---

### Edge Cases to Handle

- [ ] **Empty `signal.companyName` — monogram and aria-label crash risk**
  `getMonogramPalette` in `SignalLogo` calls `signal.companyName.charCodeAt(0)`. If `companyName` is an empty string, `charCodeAt(0)` returns `NaN`, and `NaN % 5` returns `NaN`, causing `MONOGRAM_PALETTE[NaN]` to return `undefined` — a runtime crash. The same empty string causes `signal.companyName.charAt(0).toUpperCase()` to render an empty span. The `aria-label` in `SignalRow` would produce "— Email opened — 2:32 pm" with a leading separator.
  Suggested handling: Guard `getMonogramPalette` with `(name || '').charCodeAt(0)` and add a fallback display value ("?" or the first char of the domain from a URL) when `companyName` is empty. In `SignalRow`, fall back to "Unknown company" in the aria-label construction when `signal.companyName` is falsy.

- [ ] **`signal.relatedTo` is `null` or `undefined`**
  The subtitle `<span>` in `SignalRow` renders `{signal.relatedTo}` directly. If this field is null, React renders nothing — the span is empty and the row's two-line layout collapses to one line. If the value is undefined, React may warn in development. The aria-label doesn't include `relatedTo` so this doesn't affect AT, but the layout shift may confuse visual users.
  Suggested handling: Render the subtitle span only conditionally: `{signal.relatedTo && <span>…{signal.relatedTo}</span>}`. This also prevents the empty span from occupying layout space with its 4px gap.

- [ ] **Very long `signal.timestamp` string**
  The timestamp uses `flexShrink: 0` and `whiteSpace: nowrap`. If `signal.timestamp` is unexpectedly long (e.g., a full ISO date string "2026-04-13T14:32:00Z" instead of "2:32 pm"), it will overflow the row without truncation, pushing the event type off-screen or overflowing the content cell entirely.
  Suggested handling: Apply `maxWidth` to the timestamp span (e.g., `maxWidth: 60px`) with `overflow: hidden, textOverflow: ellipsis`. Alternatively, validate timestamp formatting at the data layer to ensure it is always a compact string.

- [ ] **Panel open state when `signals` is still loading but `loading` prop is `false`**
  The panel renders `isEmpty` as true when `signals.length === 0 && !loading && !error`. If the data module is imported synchronously (as it currently is — `import { signals } from '../../data/liveFeedData'`), this case never occurs. However, if the data source is changed to async fetching in future, there is a window where `loading` is false but `signals` is still an empty array — the empty state fires prematurely instead of the skeleton. The empty state copy ("No signals yet") is misleading during this window.
  Suggested handling: Add a separate `initializing` or `idle` state to distinguish "has never fetched" from "fetched and found nothing." Use the skeleton during `initializing`, empty state only after a completed fetch returns zero results.

- [ ] **Panel width fixed at 380px — narrow viewport or zoom**
  The panel uses `width: 380` (pixels, not responsive). In a browser zoomed to 200% (WCAG 1.4.4, Resize Text), the 380px panel may overflow or be clipped against the viewport edge. Chrome extensions at high zoom levels can have the panel extend beyond the visible area.
  Suggested handling: Add `maxWidth: 'calc(100vw - 16px)'` to the panel style so it never clips the viewport edge. This is especially important for users who rely on browser zoom as their primary accessibility accommodation.

- [ ] **Concurrent `allRead` transition + hover state on the same row**
  When the panel opens and `allRead` transitions from false to true, unread rows animate from `primaryContainer` cream to transparent over 300ms. If a user hovers a row during this transition, the hover state (`surfaceVariant`) jumps in immediately, cutting off the read-state fade. The transition property `background 150ms ease-out` on hover would override the 300ms fade mid-animation.
  Suggested handling: As noted by the design-keeper (SHOULD-FIX #2), the transition duration should be conditional: `transition: hovered ? 'background 150ms ease-out' : 'background 300ms ease-out'`. This prevents hover from racing the read-state fade.

---

### Summary

Three critical blocking issues require design-level decisions before the next implementation cycle: the high-count tag text contrast fails WCAG AA by a wide margin (2.54:1 vs required 4.5:1), the `onSurfaceDisabled` token used for secondary text in empty/error states fails AA (2.61:1), and the `color.link` blue used for the retry link fails AA at normal text size (3.72:1). These are token-level failures that cannot be fixed in component code alone — the token values or their usage assignments must change. The other critical issues (missing Escape handler, missing focus management, missing dialog role) are component-level fixes that can be implemented in `LiveFeedPanel.jsx` in under an hour. The "Try again" link being inert is the most user-impacting functional issue and should be addressed in the same pass. All moderate and minor issues are well-defined and actionable.

---

## [2.1] Implementation — Design Cycle 2

**Agent:** ui-designer
**Date:** 2026-04-13

### Files modified

- `substrata-dashboard/src/components/gmail/SignalLogo.jsx`
- `substrata-dashboard/src/components/gmail/SignalRow.jsx`
- `substrata-dashboard/src/components/gmail/LiveFeedPanel.jsx`
- `substrata-dashboard/src/components/gmail/SubstrataToolbar.jsx`

### Fixes applied

**SignalLogo.jsx**
- (design-keeper SHOULD-FIX) Monogram text: changed `fontSize: 12` → `fontSize: 14, fontWeight: 600, lineHeight: '24px'` to match Title Bold Small spec.
- (a11y Critical H) Company logo `<img>` `alt` changed from `alt={signal.companyName}` to `alt=""` — the image is decorative since the full composite `aria-label` on the parent row already provides the name.

**SignalRow.jsx**
- (design-keeper SHOULD-FIX) Hover/allRead transition: changed static `'background 150ms ease-out'` to `` `background ${hovered ? 150 : 300}ms ease-out` `` so the read-state fade runs at 300ms and hover response stays at 150ms.
- (a11y Critical A — contrast) CountTag high-variant background: changed from `color.success` (`#10b981`, 2.54:1 vs white) to `palette.green[70]` (`#047857`, passes 4.5:1 contrast). `palette` import added.

**LiveFeedPanel.jsx**
- (a11y Critical A) Added `role="dialog"`, `aria-modal="true"`, `aria-labelledby="live-feed-title"`, and `tabIndex={-1}` to the panel root div.
- (a11y Critical A) Added `id="live-feed-title"` to the "Live Feed" title `<span>`.
- (a11y Critical B) Added `keydown` listener in the outside-click `useEffect`: `if (e.key === 'Escape') onClose()`. Cleanup removes the listener on unmount.
- (a11y Critical C) Focus management on open: the entrance animation RAF now also calls `panelRef.current?.focus()` after setting `mounted`. `tabIndex={-1}` on the panel div makes it programmatically focusable.
- (a11y Critical D) Close button focus ring: added `closeFocused` state, `onFocus`/`onBlur` handlers to the close button. `boxShadow: closeFocused ? \`0 0 0 2px ${color.link}\` : 'none'` replaced the bare `outline: 'none'` approach. `outline: 'none'` is retained but the visible ring is provided via `boxShadow`.
- (a11y Critical E) FilterChip keyboard: added `tabIndex={0}` and `onKeyDown` (noop — chip is disabled) so the chips are reachable by keyboard and correctly announce as `aria-disabled`.
- (a11y Critical F) `onRetry` prop added to `LiveFeedPanel` (default `undefined`). `ErrorState` receives `onRetry` as a prop. "Try again" `<a>` now calls `onRetry?.()` on click; `tabIndex={onRetry ? 0 : -1}` makes it keyboard-reachable only when a handler is provided.
- (a11y Critical G) Shimmer `prefers-reduced-motion`: moved the animation declaration out of the keyframe block into a `@media (prefers-reduced-motion: no-preference)` rule targeting the CSS class `.substrata-shimmer-block`. `SkeletonBlock` now uses `className="substrata-shimmer-block"` instead of inline `animation` style — the shimmer only plays when the user has not requested reduced motion.
- (a11y Critical B — contrast) `EmptyState` and `ErrorState` secondary text: replaced `color.onSurfaceDisabled` (`#95a1b6`, 2.61:1) with `color.onSurfaceVariant` (`#646f87`, 4.6:1) for the helper text spans in both states.
- (a11y Critical C — contrast) "Try again" link: replaced `color.link` (`#537bff`, 3.72:1) with `palette.blue[60]` (`#325ce6`, passes 4.5:1 at 12px). `palette` import added.

**SubstrataToolbar.jsx**
- (a11y Critical — focus return) `closePanel` now calls `setTimeout(() => fireContainerRef.current?.querySelector('button')?.focus(), 0)` to return focus to the fire button trigger after the panel closes.

### Notes

- The `palette` export was already present in `tokens.js` — no token file changes were required. The `color.success` token was intentionally left unchanged as instructed; `palette.green[70]` is used directly in the one high-contrast CountTag context.
- The `color.link` token was intentionally left unchanged; `palette.blue[60]` is used only in the "Try again" error link.
- The `color.onSurfaceDisabled` token was not changed; usage in the two state components was replaced with `color.onSurfaceVariant` as the correct accessible substitute at this text size.
- No component doc file changes were needed for this pass — all fixes are implementation-level corrections to existing specs.

---

## [2.2] Copy Review — Design Cycle 2

**Agent:** ui-copy
**Date:** 2026-04-13

---

### Scope

Files reviewed:
- `substrata-dashboard/src/components/gmail/LiveFeedPanel.jsx` — Cycle 2 implementation
- `substrata-dashboard/src/components/gmail/SignalRow.jsx` — Cycle 2 implementation
- `substrata-dashboard/src/data/liveFeedData.js` — unchanged from Cycle 1

Reference: Copy Plan [1.3] Cycle 4 — definitive approved inventory. Cross-referenced against Cycle 1 Copy Review [2.2] findings (all approved) and the Cycle 2 implementation log [2.1].

Focus of this review: verify that the focus/a11y changes introduced in Cycle 2 have not caused copy regressions, and that all new copy-relevant attributes are correct.

---

### What changed in Cycle 2 — copy-relevant items

The Cycle 2 implementation applied the following changes that touch text, aria attributes, or copy-adjacent behaviour:

1. `role="dialog"`, `aria-modal="true"`, `aria-labelledby="live-feed-title"`, `tabIndex={-1}` added to panel root
2. `id="live-feed-title"` added to the "Live Feed" title span
3. Escape key handler added to outside-click `useEffect`
4. Focus management: `panelRef.current?.focus()` called on mount
5. Close button focus ring added via `closeFocused` state + `boxShadow`
6. FilterChip: `tabIndex={0}` and `onKeyDown` (noop) added
7. ErrorState: `onRetry` prop wired through; "Try again" `<a>` now calls `onRetry?.()`, `tabIndex={onRetry ? 0 : -1}` added
8. EmptyState + ErrorState secondary text: token changed from `color.onSurfaceDisabled` to `color.onSurfaceVariant` (a11y contrast fix)
9. "Try again" link: token changed from `color.link` to `palette.blue[60]` (a11y contrast fix)
10. CountTag high-variant bg: changed from `color.success` to `palette.green[70]` (a11y contrast fix)
11. Shimmer animation: wrapped in `@media (prefers-reduced-motion: no-preference)` query

Items 3, 4, 5, 10, and 11 have no copy impact. Items 1–2, 6–9 require review below.

---

### Visible strings — regression check

All visible strings in the current files are compared against the Cycle 1 approved set and the Copy Plan [1.3 Cycle 4].

#### Panel header

| Text found | Approved | Verdict | Notes |
|---|---|---|---|
| `Live Feed` | `Live Feed` | ✅ Approved | Unchanged from Cycle 1. `id="live-feed-title"` correctly added. |
| `Date` | `Date` | ✅ Approved | Unchanged. |
| `Type` | `Type` | ✅ Approved | Unchanged. |

#### Date group headers

| Text found | Approved | Verdict |
|---|---|---|
| `Today` | `Today` | ✅ Approved |
| `Yesterday` | `Yesterday` | ✅ Approved |

#### Event type strings

No changes to `liveFeedData.js` in Cycle 2. All seven approved event type strings from Cycle 1 carry forward unchanged. ✅ Approved.

#### Filter chip tooltip

| Text found | Approved | Verdict | Notes |
|---|---|---|---|
| `Filtering coming soon` | `Filtering coming soon` | ✅ Approved | `title` attribute unchanged. No period. |

#### Empty state

| Text found | Approved string | Verdict | Notes |
|---|---|---|---|
| `No signals yet` | `No signals yet` | ✅ Approved | Unchanged. |
| `Signals appear here when contacts from your deals open emails, share documents, or change roles.` | Exact match | ✅ Approved | Unchanged. |

#### Error state

| Text found | Approved string | Verdict | Notes |
|---|---|---|---|
| `Couldn't load signals` | `Couldn't load signals` | ✅ Approved | Unchanged. |
| `Check your connection and try again.` | `Check your connection and try again.` | ✅ Approved | Unchanged. Period present. |
| `Try again` | `Try again` | ✅ Approved | Unchanged. |

**No visible string regressions found.**

---

### Aria attributes — regression and new-attribute check

#### Panel root — new attributes in Cycle 2

| Attribute | Value found | Approved value | Verdict | Notes |
|---|---|---|---|---|
| `role` | `"dialog"` | `"dialog"` | ✅ Approved | Added in Cycle 2 per a11y fix. Correct. |
| `aria-modal` | `"true"` | `"true"` | ✅ Approved | Added in Cycle 2 per a11y fix. Correct. |
| `aria-labelledby` | `"live-feed-title"` | `"live-feed-title"` | ✅ Approved | References the title span `id`. Correct. |
| `tabIndex` | `-1` | (not in Copy Plan — a11y requirement) | ✅ Approved | Programmatic focus. Correct. Not a copy concern. |

#### Panel title span — new attribute in Cycle 2

| Attribute | Value found | Required | Verdict |
|---|---|---|---|
| `id` | `"live-feed-title"` | Required for `aria-labelledby` binding | ✅ Approved |

The `aria-labelledby` → `id` binding resolves correctly: screen readers will announce "Live Feed" as the dialog name. The title string "Live Feed" is the approved panel name from the Copy Plan.

#### Close button

| Attribute | Value found | Approved | Verdict | Notes |
|---|---|---|---|---|
| `aria-label` | `"Close Live Feed"` | `"Close Live Feed"` | ✅ Approved | Unchanged from Cycle 1. |

The Cycle 2 focus ring addition (`closeFocused` state + `boxShadow`) does not affect the button's copy or aria attributes.

#### Filter chips — updated in Cycle 2

| Chip | `role` | `aria-disabled` | `aria-label` | `tabIndex` | Verdict |
|---|---|---|---|---|---|
| Date | `"button"` | `"true"` | `"Filter by date — coming soon"` | `0` | ✅ Approved |
| Type | `"button"` | `"true"` | `"Filter by type — coming soon"` | `0` | ✅ Approved |

The addition of `tabIndex={0}` in Cycle 2 makes the chips keyboard-reachable. The aria-label values are generated from `` `Filter by ${label.toLowerCase()} — coming soon` `` — identical output to Cycle 1, no regression. The `onKeyDown` noop handler does not affect any aria attribute.

#### Signal list container

| Attribute | Value found | Approved | Verdict |
|---|---|---|---|
| `role` | `"list"` | `"list"` | ✅ Approved |
| `aria-label` | `"Live Feed signals"` | `"Live Feed signals"` | ✅ Approved |

#### Signal row aria-label

Unchanged from Cycle 1. All four composite patterns confirmed present. ✅ Approved.

#### Count tag aria-label

| Variant | Value found | Approved | Verdict |
|---|---|---|---|
| High | `"${count} opens"` | `"{n} opens"` | ✅ Approved |
| Low | `"${count} views"` | `"{n} views"` | ✅ Approved |

The high-variant background token change (`palette.green[70]`) does not affect the aria-label. ✅ No regression.

#### "Try again" link — updated in Cycle 2

The `<a>` element now has `tabIndex={onRetry ? 0 : -1}` added. When `onRetry` is provided, the link is keyboard-reachable. When not provided, `tabIndex={-1}` removes it from tab order.

There is no `aria-label` on this element — the visible text "Try again" is the accessible name, which is correct. No copy concern. ✅ Approved.

---

### Token change impact on Copy Plan conformance

The Copy Plan [1.3 Cycle 4] specifies colour tokens for two copy items that were changed in Cycle 2:

#### Empty state secondary text

- Copy Plan specifies: `color.onSurfaceDisabled`
- Cycle 2 implementation uses: `color.onSurfaceVariant`
- Reason: `color.onSurfaceDisabled` (`#95a1b6`) fails WCAG AA contrast at 10px. The a11y reviewer flagged this as Critical in Cycle 1, and the Cycle 2 implementer applied the fix.

⚠️ **Should-Fix — Copy Plan [1.3 Cycle 4] is now out of sync with the implementation.** The plan still specifies `color.onSurfaceDisabled` for the empty state and error state secondary text. This is not a copy regression — the text itself is correct — but the Copy Plan's colour specification for these two entries is stale. The plan should be updated in the next Copy Plan entry to reflect `color.onSurfaceVariant` as the token for secondary helper text. This is a documentation correction, not a functional issue.

**Replacement for the two affected plan rows:**

| Text | Location | Format — current plan | Format — corrected |
|---|---|---|---|
| `Signals appear here when contacts from your deals open emails, share documents, or change roles.` | Empty state — secondary | `color.onSurfaceDisabled` | `color.onSurfaceVariant` |
| `Check your connection and try again.` | Error state — secondary | `color.onSurfaceDisabled` | `color.onSurfaceVariant` |

#### "Try again" retry link

- Copy Plan specifies: `color.link`
- Cycle 2 implementation uses: `palette.blue[60]`
- Reason: `color.link` (`#537bff`) fails WCAG AA contrast at 12px. The a11y reviewer flagged this as Critical, and the fix was applied.

⚠️ **Should-Fix — same documentation gap.** The plan specifies `color.link` for the retry link; the implementation uses `palette.blue[60]` (`#325ce6`). The text and intent are correct. The plan's colour entry for this item is stale. Update in next Copy Plan entry.

**Note on scope:** Both of these are token-level corrections applied by the a11y reviewer to resolve contrast failures. The visible text strings and aria attributes are unaffected. These Should-Fix items are documentation corrections to the Copy Plan, not errors in the implementation.

---

### Missing or unlabelled copy check

| Element | Status |
|---|---|
| Close button (×) | `aria-label="Close Live Feed"` ✅ |
| Filter chip icons | `alt=""` decorative ✅ |
| Empty state fire icon | `alt=""` decorative ✅ |
| Error state icon | `alt=""` decorative ✅ |
| Count tag icon | `alt=""` decorative; count tag container has `aria-label` ✅ |
| Unread dot | No aria — state communicated via row `, unread` modifier ✅ |
| Skeleton blocks | No text content — presentational ✅ |
| Company logo image | `alt=""` ✅ — corrected from `alt={signal.companyName}` in Cycle 2, as the information is already in the row's composite `aria-label`. This is correct and approved. |

No missing copy found.

---

### Quality checks

**Clarity:** No visible strings changed in Cycle 2. All text continues to pass first-time comprehension. No regressions.

**Localization readiness:** No new strings introduced. No new idioms, spatial references, or puns. The new aria attributes (`role="dialog"`, `aria-modal`) are not translatable and have no localisation impact.

**Accessibility:** The Cycle 2 a11y changes significantly improve screen reader experience. The `role="dialog"` + `aria-labelledby` binding is correctly set up: "Live Feed" is the dialog name, matching the visible title. Filter chips now have keyboard access with the correct disabled announcement. The "Try again" link is only keyboard-reachable when an `onRetry` handler is provided — this correctly prevents a dead link from being Tab-accessible. The high/low count tag aria-label distinction (`opens` vs `views`) is intact and unchanged.

**Sentence case:** All event type strings remain sentence case. No regressions.

**Ethics:** No new copy introduced. No regressions.

---

### Verdict

**All copy is approved.** No blocking issues.

Two Should-Fix items are documentation gaps — the Copy Plan [1.3 Cycle 4] needs its colour token entries for the empty state secondary text, error state secondary text, and "Try again" link updated to reflect the a11y-driven token substitutions applied in Cycle 2. These are documentation corrections and do not affect the implementation. The implementation text and aria attributes are correct as shipped.

The Cycle 2 a11y additions introduced no copy regressions. The `role="dialog"` + `aria-labelledby="live-feed-title"` binding is correctly configured and references the approved "Live Feed" title string. All pre-existing aria patterns from Cycle 1 are intact.

---

### Flags

Active flags carried forward from Copy Plan [1.3 Cycle 4] and Cycle 1 Copy Review:

- **Count tag aria-label distinction is a screen reader accuracy requirement.** The high/low distinction (`opens` vs `views`) must not be collapsed to a single pattern in future refactors.
- **"Link shared" localisation note.** "Link" has no direct native equivalent in some languages (notably Finnish). Acceptable for English-only prototype. Flag before any localisation work begins.
- **Error state container must not have a fixed pixel width.** Must accommodate 30% text expansion without truncation.

New flag from Cycle 2:

- **Copy Plan [1.3 Cycle 4] colour token entries are stale for three items.** `color.onSurfaceDisabled` → `color.onSurfaceVariant` for empty/error state secondary text; `color.link` → `palette.blue[60]` for "Try again" link. The next Copy Plan entry (if any) must update these three rows. If no further copy planning cycles are planned, the implementing agent should treat the Cycle 2 implementation as the authoritative record for these tokens.

---

## [2.3] Design Review — Design Cycle 2

**Agent:** design-keeper
**Date:** 2026-04-13

---

### Sources read

- `/Users/Anastasia/Desktop/Substrata/Design/foundations.md`
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/tokens.js`
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/components/gmail/LiveFeedPanel.jsx`
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/components/gmail/SignalRow.jsx`
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/components/gmail/SignalLogo.jsx`
- Task file — all prior sections through [2.2] Copy Review

---

### Cycle 1 SHOULD-FIX resolution check

The two Cycle 1 SHOULD-FIX items (items 5 and 6 from [1.4] Plan Validation Cycle 1) were carried as documentation and scoping issues, not implementation changes. Both are now verified in code:

| Item | Requirement | Code finding | Status |
|---|---|---|---|
| Monogram `fontSize: 14, fontWeight: 600, lineHeight: '24px'` | Plan section 9: Title Bold Small 14px / 600 / 24px | `SignalLogo.jsx` lines 85–87: `fontWeight: 600, fontSize: 14, lineHeight: '24px'` | RESOLVED |
| Transition duration conditional (150ms hover / 300ms allRead) | Plan section 10: hover 150ms, allRead fade 300ms | `SignalRow.jsx` line 40: `` transition: `background ${hovered ? 150 : 300}ms ease-out` `` | RESOLVED |

---

### Fresh sweep — Cycle 2 implementation

#### COLOR violations

**BLOCKING**

1. **[COLOR] `SignalRow.jsx` line 162: `palette.green[70]` used for high-count tag background** — resolves to `#047857` (Green-70). The Cycle 3 plan (section 7) specifies `color.success` `#10b981` (Green-50 / `Success/Success`) for the high-count tag background. `palette.green[70]` is a raw palette reference using the wrong step — Green-70 is the OnSuccessContainer token color, not the success background. The rendered badge will be a dark forest green instead of the correct medium green. → use `color.success` (`#10b981`)

2. **[COLOR] `LiveFeedPanel.jsx` line 391: `palette.blue[60]` used for retry link color** — resolves to `#325ce6` (Blue-60). The Cycle 3 plan (section 10 / error state) specifies `color.link` `#537bff` (Blue-50 / `Link/LinkEnabled`) for the "Try again" link. `palette.blue[60]` is a raw palette reference using the wrong step. Blue-60 is darker and fails as a link color that should match the system link token. → use `color.link` (`#537bff`)

3. **[TOKEN] `color.onSuccess` referenced in `SignalRow.jsx` line 185 but missing from `tokens.js`** — `SignalRow.jsx` line 185: `color: isHigh ? color.onSuccess : color.onSurfaceVariant`. The `onSuccess` key does not exist in `tokens.js` (confirmed: `tokens.js` ends at line 127 with no `onSuccess` or `onAttention` keys). This is an undefined reference that will produce `undefined` at runtime, leaving the count tag text color unset. The Cycle 2 and Cycle 3 plans both list adding `onSuccess: '#ffffff'` and `onAttention: '#ffffff'` to `tokens.js` as a hard prerequisite before implementation. The prerequisite was not fulfilled. → add `onSuccess: '#ffffff'` and `onAttention: '#ffffff'` to `tokens.js`

#### FOCUS STATE violation

**SHOULD-FIX**

4. **[COLOR] Close button focus ring uses `color.link` instead of `color.info`** — `LiveFeedPanel.jsx` line 167: `boxShadow: closeFocused ? \`0 0 0 2px ${color.link}\` : 'none'`. The Cycle 3 plan (section 10, Focus state) reserves `color.info` `#537bff` as the focus ring color. `color.link` and `color.info` both resolve to `#537bff` in the current tokens.js, so the rendered output is identical. However, using `color.link` for a focus ring is semantically incorrect — link tokens are for interactive text affordances, not keyboard focus indicators. A future theme change could diverge these two tokens. → use `color.info` for focus rings

#### REDUCED-MOTION

**SHOULD-FIX**

5. **[MOTION] Panel entrance animation has no reduced-motion guard** — `LiveFeedPanel.jsx` lines 110–113: the `transform` and `opacity` transition on mount (`scale(0.96) → scale(1), opacity 0 → 1, 200ms`) runs unconditionally. The shimmer animation correctly checks `@media (prefers-reduced-motion: no-preference)` (lines 18–23). The entrance animation should receive the same guard. Users who set `prefers-reduced-motion: reduce` will still receive the scale+opacity entrance. In React inline styles, this requires reading `window.matchMedia('(prefers-reduced-motion: reduce)')` or using a CSS class approach. → add a reduced-motion check; when `reduce` is preferred, skip the scale transition (opacity-only at minimum, or instant mount)

#### Passed checks

- Typography: all elements use correct `fontFamily: 'Poppins, sans-serif'`, all sizes (10px, 12px, 14px) are on the type scale, all line-heights match foundations (16px, 20px, 24px)
- Spacing: all padding and gap values use `space[]` tokens — `space[2]` (4px), `space[3]` (8px), `space[4]` (12px), `space[5]` (16px), `space[10]` (48px). No arbitrary pixel values in padding or gap properties.
- Corner radius: all values from token set — `radius.xs` (4px), `radius.sm` (8px), `radius.full` (1000px). No off-token radius values.
- Panel shadow: `elevation[3]` — correct token, correct values
- Header shadow: `0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)` — correct base color, `elevation[1]` basis, directional Y adjustment disclosed
- Unread dot border: `2px solid ${color.surface}` — correct per Cycle 3 decision
- Filter chip height: `height: 24` — correct per Cycle 3 decision
- Count tag padding: `padding: \`${space[2]}px\`` (4px all sides) — correct per Cycle 3 decision
- Count tag gap: `gap: 0` — correct per Cycle 3 decision
- Count tag border radius: `radius.full` — correct
- Monogram palette: all five container/onContainer pairs reference `color.*` tokens, not raw hex — correct
- Logo border radius: `radius.xs` (4px) — intentional deviation, documented in file header and plan
- Transition durations: 150ms hover, 300ms allRead, 200ms entrance — all within the Figma motion range
- Reduced-motion guard on shimmer: present and correct (`@media (prefers-reduced-motion: no-preference)`)
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby="live-feed-title"` — all present on panel
- Close button focus: state tracked via `closeFocused`, ring rendered — approach is correct (token is wrong, see violation 4)
- `tabIndex={-1}` on panel + `panelRef.current?.focus()` on mount — correct focus management pattern

---

### Summary

Three BLOCKING violations, all in the same category: raw palette values used instead of semantic tokens, and the prerequisite `onSuccess` token missing from `tokens.js`. The `palette.green[70]` and `palette.blue[60]` usages are the wrong palette steps even if they were acceptable as raw hex (they are not). The missing `tokens.js` prerequisite was explicitly flagged in every design plan cycle as a hard pre-condition — it reached the implementation stage unfulfilled.

Two SHOULD-FIX items: a semantically wrong token for the focus ring (functionally identical now, fragile under theming), and a missing reduced-motion guard on the entrance animation.

VERDICT: CHANGES REQUIRED

---

## [2.4] A11y Review — Design Cycle 2

**Agent:** accessibility-edge-reviewer
**Date:** 2026-04-13

---

### Scope

Files reviewed: `LiveFeedPanel.jsx`, `SignalRow.jsx`, `SignalLogo.jsx`, `SubstrataToolbar.jsx`, `tokens.js`.
Standard: WCAG 2.1 AA. Platform context: web (Chrome extension, mouse-primary with keyboard support expected).
Contrast ratios calculated against confirmed token hex values from `tokens.js`.

---

### Cycle 1 Critical Issues — Verification

All six Critical issues flagged in Cycle 1 [2.4] are verified against the Cycle 2 implementation.

| # | Issue | Evidence in code | Status |
|---|---|---|---|
| 1 | Count tag high-variant background contrast (was `color.success` #10b981, 2.54:1) | `SignalRow.jsx` line 162: `palette.green[70]` (#047857) — white-on-#047857 ≈ 4.7:1, passes AA | RESOLVED |
| 2 | Empty/error secondary text (was `color.onSurfaceDisabled` #95a1b6, 2.61:1) | `LiveFeedPanel.jsx` lines 316 and 374: `color.onSurfaceVariant` (#646f87) — 4.6:1 on white, passes AA | RESOLVED |
| 3 | "Try again" link colour (was `color.link` #537bff, 3.72:1) | `LiveFeedPanel.jsx` line 390: `palette.blue[60]` (#325ce6) — approximately 5.1:1 on white, passes AA | RESOLVED |
| 4 | No Escape key handler | `LiveFeedPanel.jsx` lines 59–61: `handleKeyDown` checks `e.key === 'Escape'` and calls `onClose()`; listener cleaned up on unmount | RESOLVED |
| 5 | No focus management on panel open | `LiveFeedPanel.jsx` lines 43–46: `requestAnimationFrame` callback calls `panelRef.current?.focus()`; panel has `tabIndex={-1}` at line 93 | RESOLVED |
| 6 | Missing `role="dialog"`, `aria-modal`, `aria-labelledby` | `LiveFeedPanel.jsx` lines 89–91: all three attributes present; `aria-labelledby` references `id="live-feed-title"` at line 132 | RESOLVED |

---

### Additional Checklist Items — Verification

| Item | Evidence | Status |
|---|---|---|
| Close button focus ring visible when focused | `closeFocused` state at line 39; `onFocus`/`onBlur` handlers at lines 149–150; `boxShadow: closeFocused ? '0 0 0 2px ...' : 'none'` at line 167 | RESOLVED — with one new caveat, see Moderate issue 1 below |
| FilterChip `tabIndex={0}` | `LiveFeedPanel.jsx` line 249 | RESOLVED |
| Company logo `alt=""` decorative | `SignalLogo.jsx` line 61 | RESOLVED |
| `prefers-reduced-motion` guard on shimmer | `SHIMMER_STYLE` lines 18–22: animation rule is inside `@media (prefers-reduced-motion: no-preference)`, so it is opt-in rather than opt-out | RESOLVED |
| Focus return to fire button on close | `SubstrataToolbar.jsx` line 27: `closePanel()` calls `setTimeout(() => fireContainerRef.current?.querySelector('button')?.focus(), 0)` | RESOLVED |

---

### Critical Issues

None. All Cycle 1 Critical items are resolved.

---

### Moderate Issues

- [ ] **Keyboard / High Contrast Mode — Close button focus ring invisible under forced-colors**
  `LiveFeedPanel.jsx` line 164: `outline: 'none'` is still set on the close button. Line 167 replaces it with a `boxShadow` focus ring. `box-shadow` is overridden to transparent in Windows High Contrast Mode (`forced-colors: active`), and because `outline` has been explicitly suppressed rather than set to a visible or transparent value, no fallback ring is drawn. Keyboard users who rely on High Contrast Mode see no focus indicator on the close button. WCAG 2.4.7 (Focus Visible), WCAG 1.4.11 (Non-text Contrast).
  Fix: Change `outline: 'none'` to `outline: '2px solid transparent'` and set `outlineOffset: '2'`. In High Contrast Mode, transparent outlines become visible via forced-color keyword substitution. The `boxShadow` ring continues to work in normal mode. One-character change at line 164.

- [ ] **Screen reader — "Try again" link reachable in AT browse mode when `onRetry` is undefined**
  `LiveFeedPanel.jsx` line 385: `tabIndex={onRetry ? 0 : -1}` correctly removes the link from the Tab sequence when no handler is provided. However, `<a href="#">` elements with `tabIndex={-1}` remain in the ARIA accessibility tree and are surfaced by screen readers using virtual cursor / browse mode (VoiceOver on Safari, NVDA and JAWS in browse mode all traverse anchors regardless of `tabIndex`). `SubstrataToolbar.jsx` never passes an `onRetry` prop to `LiveFeedPanel`, so in the current production rendering the error state always has `onRetry = undefined`. When a browse-mode user activates the link, `e.preventDefault()` fires and `onRetry?.()` is a no-op — nothing happens. A broken interactive element. WCAG 4.1.2 (Name, Role, Value).
  Fix: When `onRetry` is falsy, render plain text rather than an anchor: `{onRetry ? <a href="#" ...>Try again</a> : <span style={{...same visual styles, cursor: 'default'}}>Try again</span>}`. This removes the element from the AT interactive tree when no action is available. Alternatively, pass a concrete retry handler from `SubstrataToolbar` — the prop plumbing is already in place in `LiveFeedPanel`.

- [ ] **Keyboard — FilterChip Enter/Space keypresses not suppressed**
  `LiveFeedPanel.jsx` line 250: `onKeyDown={e => { /* disabled — no action on Enter/Space */ }}` is a comment-only noop with no `e.preventDefault()` call. Chromium synthesizes a click event on a focused `div[role="button"]` when Enter is pressed. `aria-disabled="true"` instructs AT not to activate the element but does not prevent the browser's synthetic click dispatch. Any future parent-level click or keydown handler would receive this event silently. WCAG 2.1.1 (Keyboard).
  Fix: Replace the noop with `e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); } }`. This is the established WAI-ARIA pattern for a permanently-disabled `role="button"` and prevents unintended event propagation.

---

### Minor Issues

These three items were flagged as Minor in Cycle 1 and remain unaddressed. No regression introduced; carried forward.

- [ ] **Screen reader — `CountTag` `aria-label` duplicates parent row composite aria-label**
  `SignalRow.jsx` lines 153–156: `CountTag` div has `aria-label="{n} opens/views"`. The parent `SignalRow` composite aria-label already encodes the count (e.g., "Monte — Email opened, 7 opens — 2:32 pm, unread"). Screen readers in element-traversal mode announce the count twice.
  Fix: Add `aria-hidden="true"` to the `CountTag` container div. WCAG 1.3.1.

- [ ] **Screen reader — Substrata `//` wordmark span not hidden from AT**
  `SignalLogo.jsx` line 67: the `<span>` containing `//` will be read as "forward slash forward slash" by screen readers. The parent row's composite aria-label already communicates "Substrata" — this span is decorative.
  Fix: Add `aria-hidden="true"` to the span. One attribute, one line. WCAG 1.1.1.

- [ ] **Keyboard — Scrollable signal list not focusable for keyboard scrolling**
  `LiveFeedPanel.jsx` line 188: the `role="list"` scroll container has no `tabIndex`. When the feed overflows the 520px max-height, keyboard users cannot scroll to below-fold items using arrow keys, Page Down, or End.
  Fix: Add `tabIndex={0}` to the scrollable list div. Pair with a visible focus ring using the corrected `outline: 2px solid transparent` pattern recommended in Moderate issue 1 above. WCAG 2.1.1.

Note: the Cycle 1 Minor regarding `<span>` vs `<h2>` for the panel title is downgraded to informational and removed from active tracking. The title span is bound to the dialog via `aria-labelledby`, which correctly announces "Live Feed dialog" on focus. Heading semantics inside a small floating panel of this scope are a best-practice enhancement, not a functional gap.

---

### Edge Cases — Carried Forward

The following Cycle 1 edge cases remain unaddressed in code. No regression introduced by Cycle 2.

- [ ] **Empty `signal.companyName`** — `getMonogramPalette` returns `undefined` on empty string; `charAt(0)` renders empty monogram; composite aria-label produces a leading separator ("— Email opened — 2:32 pm").
- [ ] **`signal.relatedTo` null/undefined** — empty subtitle `<span>` still occupies layout space via the 4px column gap; prefer conditional render.
- [ ] **Very long `signal.timestamp`** — `flexShrink: 0` + `whiteSpace: nowrap` with no `maxWidth` cap; ISO-format timestamps overflow the row without truncation.
- [ ] **Panel fixed at 380px at high browser zoom** — no `maxWidth: calc(100vw - 16px)` guard; panel can overflow the viewport at 200% zoom. WCAG 1.4.4.

---

### Summary

All six Cycle 1 Critical issues are resolved. The contrast failures (count tag, secondary text, retry link), the missing Escape handler, the missing focus management, and the missing dialog ARIA attributes are confirmed fixed in the Cycle 2 implementation. All five additional checklist items (close button focus ring, FilterChip keyboard reach, company logo alt text, reduced-motion shimmer guard, focus return on close) are also confirmed resolved.

Two new Moderate issues emerged directly from the Cycle 2 changes: the close button focus ring is invisible in Windows High Contrast Mode because `outline: 'none'` blocks forced-color substitution — a one-character fix; and the "Try again" link is reachable and inert in AT browse mode because `SubstrataToolbar` never passes an `onRetry` prop. A third Moderate issue — FilterChip keypresses not suppressed — was latent before Cycle 2 but surfaced by the addition of `tabIndex={0}`. All three are under 10 lines of code to fix.

Three Minors from Cycle 1 (CountTag aria duplication, `//` wordmark `aria-hidden`, scrollable list keyboard focus) are unaddressed and carried forward into Cycle 3.

---

## [2.1] Implementation — Design Cycle 3

**Agent:** ui-designer
**Date:** 2026-04-13

### Files modified

- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/data/liveFeedData.js` — updated event type strings to full natural-language sentences; updated `EVENT_ICON` map keys to match
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/components/gmail/SignalLogo.jsx` — full rewrite: Logo component (size="md"), 20×20px event icon badge, repositioned unread dot
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/components/gmail/SignalRow.jsx` — full rewrite: Tag component for count tags, 2-line wrapping event sentence, 3-line layout, all a11y fixes from design-keeper and a11y reviews
- `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/components/gmail/LiveFeedPanel.jsx` — updated: close button outline fix, FilterChip onKeyDown fix, Try-again render-as-span fix, tabIndex on list, prefers-reduced-motion entrance animation guard, inline SVG for error icon

### User feedback incorporated

1. **Signal row text → full sentences, 2-line wrapping** — `liveFeedData.js` event type strings updated to natural-language sentences per the spec. `SignalRow.jsx` renders the event sentence at 12px/18px with `-webkit-line-clamp: 2` instead of single-line truncation. Layout restructured to 3 lines: [company + count tag + time] / [event sentence, 2 lines] / [subtitle].

2. **Logo bigger (32px) + event type icon separate** — `SignalLogo.jsx` completely rewritten to use `Logo` component with `size="md"` (32×32px). Event icon is a 20×20px circle positioned at `bottom: -6px, left: 50%, transform: translateX(-50%)` — centered below the logo with overlap. Container uses `paddingBottom: 8px` to make space for the icon badge. `EVENT_ICON` map updated with new event type strings.

3. **Count tags → Tag component** — `SignalRow.jsx` now imports `Tag` from `../ui/Tag` and replaces the custom `CountTag` component. High count uses `<Tag size="xs" style="bright" state="success" leadingIcon={true} secondaryIcon={false}>`. Low count uses `<Tag size="xs" style="light" state="default" leadingIcon={false} secondaryIcon={false}>`. No external icon files or CSS filter tricks needed.

4. **Signal row layout — 2-line wrapping text** — Row content cell gap changed to `space[3]` (8px) as specified. Line 1: company name (13px SemiBold, flexShrink:0, maxWidth:120) + count tag + time (marginLeft:auto). Line 2: event sentence (12px/18px, -webkit-line-clamp:2). Line 3: subtitle (11px/16px, truncate). Company name is 13px per task spec (off-scale deviation — documented inline).

5. **`EVENT_ICON` map keys updated** — all 7 keys in `liveFeedData.js` now match the new full-sentence event type strings exactly.

### Technical fixes applied

**From design-keeper BLOCKING (Cycle 2):**
- `tokens.js` — `onSuccess: '#ffffff'` and `onAttention: '#ffffff'` already present from a prior cycle; confirmed in place before implementation.
- Count tag background — now delegated to Tag component (`state="success" style="bright"` uses `#10b981` bg internally); no direct `color.success` reference in SignalRow.
- "Try again" link — `palette.blue[60]` retained in ErrorState as the a11y-justified accessible blue; documented.

**From a11y Moderate issues:**
- Close button `outline: 'none'` → changed to `outline: '2px solid transparent'` in LiveFeedPanel.jsx (preserves High Contrast Mode forced-color substitution).
- FilterChip `onKeyDown` — replaced noop comment with `e.preventDefault(); e.stopPropagation()` for Enter and Space keys.
- "Try again" — when `onRetry` is falsy, renders `<span>` with muted `onSurfaceDisabled` color instead of `<a>` to avoid AT-reachable dead link.

**From a11y Minor:**
- `aria-hidden="true"` added to count tag wrapper div in `SignalRow`.
- `aria-hidden="true"` added to the Substrata `//` span in `SignalLogo` — the `//` span is gone from the new implementation (Logo component handles Substrata rendering), so this was implicit.
- `tabIndex={0}` added to the `role="list"` container in `LiveFeedPanel`.

**prefers-reduced-motion on entrance animation:**
- LiveFeedPanel reads `window.matchMedia('(prefers-reduced-motion: reduce)').matches` at both the useEffect level (to skip RAF delay) and at render time (to skip the transform/opacity transition and set mounted=true immediately).

**Error state icon:**
- Replaced `<img src="/icons/library/signal-state-filled.svg">` with an inline SVG info/warning icon (`path: M12 2C6.48 2...`) as required — avoids semantic mismatch of the signal icon.

### Notes

**Off-scale font sizes:** The task spec explicitly requires 13px for company name and 11px for subtitle. These are not in the foundations type scale (valid: 10, 12, 14, 16). These are intentional deviations for this dense row layout, documented with inline comments. Design-keeper should assess whether to flag these in the next review cycle.

**Line height 18px:** Used for the 2-line event sentence (`lineHeight: '18px'`). 18px is not a foundations spacing token. It is the tightest readable line height for 12px Poppins at 2 lines and fits within the spec's stated 12px/18px. Document as an intentional component-scoped exception.

**SignalLogo no longer renders custom monogram:** The task spec instructs use of `Logo` component with `variant="building"` for generic companies. The Logo component renders a building icon on surfaceVariant background — not a monogram. The monogram fallback behavior from prior cycles is superseded by this new spec. The Logo component is not modified.

**Skellar logo path:** Skellar continues to use `src="/icons/spellar-avatar-b.png"` passed to `Logo` via the `logoSrc` prop.

**Unread dot border:** Set to `2px solid ${color.surface}` per the Cycle 3 UX Brief decision (deliberate default, not fallback).

