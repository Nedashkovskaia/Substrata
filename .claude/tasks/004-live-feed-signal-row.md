# Task 004: Implement Live Feed notification card (SignalRow) for Gmail Extension

**Created:** 2026-04-14 14:00
\*\*Status:\*\* Design — Cycle 2 of 5
**Task file:** .claude/tasks/004-live-feed-signal-row.md

## Brief

Implement the Live Feed notification card (SignalRow) for the Substrata Gmail Extension based on Anastasia's approved Figma design (node 31661:215714). The full Figma context has been fetched and the screenshot confirms the layout.

The existing implementation is at `substrata-dashboard/src/components/gmail/SignalRow.jsx`.
The design spec is at `/Users/Anastasia/Desktop/Substrata/tasks/task002.md`.

### Approved card structure from Figma (Anastasia's version):
- **Left anchor**: 24px event-type icon with 8px unread dot at top-right of icon
- **Right column, 3 rows**:
  - Row 1: Account name (12px medium, `onSurface`) + time right-aligned (10px, `onSurfaceDisabled`)
  - Row 2: Subject line preview — "Re: Subject..." truncated (10px, `onSurfaceVariant`, ellipsis, 1 line)
  - Row 3: Event description (12px medium, `onSurface`, max 2 lines, ellipsis overflow)
- **Padding**: 16px all sides (`space[5]`)
- **Gap between icon and content**: 8px (`space[3]`)
- **Gap between content rows**: 4px (`space[2]`)
- **Background**: white (`color.surface`), cards separated by 1px `color.outline` divider
- **No account logo as structural anchor** — only event-type icon
- **Fallback for no account**: show "New contact"

### Tech constraints:
- NO Tailwind — inline styles only with tokens from `substrata-dashboard/src/tokens.js`
- React/JSX, follows existing project patterns
- Must reuse DS components where available

---
<!-- Agent entries will be appended below -->

---

## UX Brief [1.1, Cycle 1]
**Agent:** ux-designer
**Date:** 2026-04-14

### Who is using this and what are they trying to do

The user is a B2B sales rep — specifically someone like Lisa G. in the seeded data — who has Gmail open as their primary work surface. They are mid-flow in their day: writing emails, checking threads, bouncing between conversations. The Live Feed panel is a peripheral signal layer, not their main task. They open it in a moment of distraction or intention — "let me quickly check what's happening with my accounts" — then return to email.

Their emotional state ranges from mildly curious to mildly anxious. Signals about sentiment turning negative or a key contact being removed carry real professional weight. Signals about high email open counts carry positive urgency. The user is not browsing leisurely — they are triage-scanning. They want to identify the one or two signals that require action, then close the panel and act.

The SignalRow is the atomic unit of that scan. Every row must answer one question in under two seconds: "Does this require my attention right now?" If the answer is yes, the row must make the next step obvious. If the answer is no, the row must get out of the way.

### Context within the product flow

The SignalRow lives inside LiveFeedPanel, which is a floating 380px overlay anchored below the fire icon in the Substrata toolbar injected into Gmail. The panel is opened intentionally by clicking the fire icon. The panel closes on click-outside or the X button. There is no navigation deeper from a signal row in this scope — clicking a row does nothing yet (detail panel is future scope).

What comes before: the user sees the fire icon with a red badge count (unread signals). They click it. The panel opens. The header shows "Live Feed" with filter dropdowns (visual only). Then date section headers ("Today", "Yesterday") separate groups of SignalRows.

What comes after: the user reads the signal, possibly switches to a relevant Gmail thread (the highlighted email row provides that bridge), and closes the panel. There is no confirmation, no further drill-down, no form to fill.

The SignalRow is a read-only ambient notification item. It should feel like a news feed item, not a task row.

### Required states

**Default (read):** White background (`color.surface`). No visual emphasis. This is the resting state for rows the user has already seen. Must not compete for attention with unread rows.

**Default (unread):** Warm tinted background (`color.primaryContainer`, `#fffcf5`). The unread dot (8px, `color.success`) on the logo cell is the primary unread signal. The background tint is secondary reinforcement. Both disappear when the panel is opened (`allRead = true`). This state must be visually distinct but not alarming — these are signals, not errors.

**Hover:** `color.surfaceVariant` (`#f5f7fa`) background. Transition in at 150ms, out at 300ms (faster in than out — feels snappy on enter, smooth on leave). The cursor stays `default` because clicking does nothing in current scope. This is the main interactive feedback state.

**Focus:** Not currently implemented. This is a usability risk (see below). Keyboard focus should show an outline that does not collide with the row dividers.

**Disabled:** Not applicable in this scope. All rows are always active.

**Error (missing data):** Several fields can be null or empty in the data model. These are not error states per se but must degrade gracefully:
- `companyName` null or empty: the Figma spec notes a fallback of "New contact" — this must be applied consistently.
- `companyLogo` null: Logo component falls back to `variant="building"` (generic building icon) — already implemented in SignalLogo.jsx.
- `relatedTo` empty string or null: the subtitle row (Line 3) should be hidden rather than showing an empty line that implies missing content.
- `eventCount` null: the count tag is simply omitted — already handled with the conditional render.
- `iconKey` missing from EVENT_ICON map: the icon `<img>` renders nothing (undefined src) — should be conditionally rendered only when the key resolves.

**Empty (no signals):** Not a SignalRow state — handled at the LiveFeedPanel level. The SignalRow itself will never render with zero data because it is only instantiated with a valid signal object.

**Loading:** Not applicable at the row level. Loading is a panel-level concern. Individual rows are rendered synchronously from seeded data.

### Edge cases

**Long company name:** The current implementation caps `maxWidth: 120px` with `overflow: hidden; text-overflow: ellipsis; white-Space: nowrap`. This is correct behavior. However, at 120px cap, a name like "Umbrella Corp" (at 13px Poppins SemiBold) fits cleanly, but "Delta Enterprises" would truncate. The visual designer must verify the 120px cap against the full seeded dataset. The aria-label carries the full untruncated name, which is correct.

**Long event description (Line 2):** The event sentence uses `-webkit-line-clamp: 2` with `overflow: hidden`. This is the right approach for a dense feed. The visual designer must confirm that 2-line clamp at 12px/18px line-height fits comfortably within the row without making rows feel cramped or inconsistent in height relative to single-line rows. Rows with 1-line descriptions will be shorter than rows with 2-line descriptions — this height variability is intentional and acceptable, but requires visual QA.

**Long subtitle (Line 3):** Single line with `text-overflow: ellipsis`. The seeded data includes a particularly long subtitle: `"Re: Possible change in point of contract things and solution"` — this is 57 characters and will truncate within the ~280px content cell width at 11px Poppins. Truncation is the correct behavior. The tooltip pattern (showing full text on hover) is not in scope for this cycle.

**Timestamp "today vs. date":** All current timestamps are time-of-day strings ("2:32 pm"). This is consistent. If a future signal used a date string ("Sep 9"), the right-aligned time element would still render correctly since it's just a string. No special handling needed.

**Multiple signals from same company:** Monte appears twice in Today, Substrata three times in Yesterday. Each renders as an independent row. There is no grouping or collapsing behavior in scope. Visual repetition of the same logo/company name is expected and acceptable.

**Company name "Substrata":** Receives special treatment in SignalLogo — `variant="substrata"` with dark background. This is visually distinct from all other rows. The visual designer should confirm the dark logo renders acceptably at 32px within the white panel context.

**The iconKey-to-icon mismatch:** The current EVENT_ICON map uses `arrow-right-top.svg` and `arrow-left-bottom.svg` for sentiment positive/negative — these are directional arrows, not sentiment icons. This is a content design decision that should be flagged for the visual designer: the icon shown in Line 2 may not clearly communicate sentiment to a user unfamiliar with the convention. Consider whether a more literal icon (thumbs up/down, upward trend) would better serve recognition over recall.

**Maximum items:** 11 signals in the seeded feed (6 today, 5 yesterday). The panel does not paginate in this scope. At the current row height (approximately 76-88px per row depending on line-2 clamp), 11 rows would require roughly 900px of scroll height — well above the panel height. The LiveFeedPanel must be scrollable, and the visual designer should confirm the scroll container does not show a scrollbar in a way that shifts row content width.

### Interaction decisions the visual design must account for

**Unread state priority:** When `allRead = true` (panel has been opened), both the background tint and the unread dot disappear. The background falls to transparent, and the dot is unmounted. This is a clean visual reset. There is no animation on this transition in the current implementation — the visual designer should consider whether a 200ms fade-out on the dot and background tint would make the "marking as read" feel more satisfying, or whether the instant reset is preferable for a business tool.

**Hover vs. unread conflict:** When a row is both unread and hovered, hover background (`surfaceVariant` `#f5f7fa`) overrides the unread tint (`primaryContainer` `#fffcf5`). The priority logic is already in place. The visual designer should check that `surfaceVariant` on an unread row does not cause the unread dot to lose sufficient contrast — the dot is success-green (#10b981) on `#f5f7fa`, which is fine, but should be verified.

**No click affordance:** The cursor is `default` and there is no active/pressed state because clicking does nothing. This is correct for the current scope but creates a minor UX risk: users conditioned by notification-style feeds (Slack, linear, email) will attempt to click rows expecting navigation. The absence of a pointer cursor mitigates this somewhat, but the lack of any click response may feel broken. This is a known scope limitation, not a design failure — but the visual designer should avoid adding visual patterns (chevrons, right arrows, full-row link underlines) that would heighten click expectation.

**Keyboard navigation:** Currently there is no `tabIndex`, no `onKeyDown`, and no focus ring on the row. The component uses `role="listitem"` which is semantically correct for a list but does not make rows keyboard-focusable. For a production accessibility pass, rows would need `tabIndex={0}` with a focus ring and keyboard handler. For this prototype scope, this is an acceptable gap — but the visual designer should not add a focus ring style if the focus state is not wired up, as a visible focus ring with no keyboard navigation would be misleading.

**Divider pattern:** The task brief specifies cards separated by a 1px `color.outline` divider. The current implementation uses background color transitions only — there are no explicit dividers rendered in SignalRow.jsx. The visual designer must determine whether dividers are applied as `border-bottom` on each row, or as a container-level `gap` with a separator element, or via the LiveFeedPanel's list container. This decision affects the appearance of the last row (should it have a bottom border?) and the date section headers (which already have a `border-t` in the Figma spec).

**Row height consistency:** With the 3-row content structure (title + event sentence + subtitle) and the 2-line clamp on Line 2, rows with short event descriptions (1 line) will be shorter than rows with long descriptions (2 lines). The seeded data shows this clearly: "The point of contact changed" (s9) is much shorter than "Your email is getting popular — Monte opened it 7 times" (s1). The visual designer should confirm this height variability is acceptable and that the 16px padding on all sides still feels balanced on a 1-line-description row.

### Usability risks summary

1. **Sentiment icons lack clarity.** Arrow icons for positive/negative sentiment rely on learned convention. Users unfamiliar with the metaphor will not immediately understand what they mean. Recommend a visual designer review of the icon choices against the Substrata icon library for more explicit alternatives.

2. **No click feedback.** Rows look interactive (hover state, unread dot) but clicking does nothing. Manage expectation through cursor and absence of affordance cues (no chevrons, no underlines).

3. **Subtitle truncation is silent.** Long subject lines truncate with ellipsis but there is no tooltip. Users cannot recover the full text. Acceptable for a prototype, but should be noted for production.

4. **Unread transition is instant.** The visual shift from unread to read when the panel opens may feel abrupt. A short fade could make the state change feel intentional.

5. **Logo monogram fallback is not implemented.** The SignalLogo comment header describes a monogram fallback (initial letter with deterministic color) but the current implementation only uses the `building` variant for non-Substrata, non-logo companies. At 32px, a generic building icon for every account (Monte, Acme Inc., Globex Ltd., Umbrella Corp) creates visual homogeneity that makes it harder to distinguish accounts at a glance. The Figma approved design uses a 24px icon (not a 32px logo with monogram) — but the visual designer should confirm whether the current 32px Logo component at `size="md"` is the correct size per the approved Figma spec (task brief specifies 24px logo, `size="sm"`), or whether the existing implementation has already diverged from spec.

---

## Design Plan [1.2, Cycle 1]
**Agent:** ui-designer
**Date:** 2026-04-14

---

### 1. Decisions Required Before Implementation

Two spec conflicts must be resolved before implementation can be final. I am documenting the divergence and stating my resolution for each.

**A. Logo cell size: 32px (`size="md"`) vs. 24px (`size="sm"`).**
The Figma-approved brief (section "Approved card structure from Figma") specifies a 24px event-type icon with the unread dot. The current implementation uses `SignalLogo` at 32px (`size="md"`) — a Logo component rendering the company brand mark, not the event-type icon. These are structurally different: the brief anchors the left cell on the event type, not the company. The current implementation anchors it on the company logo.

Resolution: The design plan follows the Figma-approved brief. The left anchor is a **24px event-type icon** (`size="sm"`, from the icon library). The company identity lives only in the text cell (Line 1: company name). The `SignalLogo` component's 32px Logo is therefore out-of-spec and should be replaced. `SignalLogo` should be renamed or repurposed to render the event-type icon at 24px with the unread dot overlay. The Logo component is removed from this view.

**B. Content row gaps: 4px vs. 8px.**
The brief specifies `space[2]` (4px) between content rows. The current implementation uses `space[3]` (8px). The design plan enforces 4px (`space[2]`, `Size/Spacing/2`) between all three content lines to preserve density. The icon-to-content gap remains 8px (`space[3]`).

---

### 2. Component Anatomy

#### 2.1 Row container

```
┌─────────────────────────────────────────────────┐
│  padding: 16px (space[5]) all sides              │
│  display: flex, align-items: flex-start          │
│  gap: 8px (space[3]) — icon cell to content cell │
│  background: [state-driven — see Section 4]      │
│  border-bottom: 1px solid color.outline          │
└─────────────────────────────────────────────────┘
```

Total row width fits within 380px panel (minus any panel padding — see Section 8 on divider strategy). Content cell width = 380 minus panel padding minus icon cell width (24px) minus gap (8px).

#### 2.2 Left anchor — icon cell

- Container: `position: relative`, `width: 24px`, `height: 24px`, `flex-shrink: 0`
- Icon: `<img>` sourced from `EVENT_ICON[signal.iconKey]`, rendered only when the key resolves (conditional render guard)
- Icon size: 24 × 24px
- Icon color treatment: icons are SVG fills — rendered at opacity 0.7 on default/read state; opacity 1.0 on unread state. This gives read rows a quieter signal icon without an extra color token.
- Unread dot: see Section 5

#### 2.3 Content cell

`flex: 1`, `min-width: 0`, `display: flex`, `flex-direction: column`, `gap: 4px` (`space[2]`, `Size/Spacing/2`)

Three rows stacked vertically with 4px separation between each.

**Line 1 — Identity + time**
- Layout: `display: flex`, `align-items: center`, `gap: 4px` (`space[2]`)
- Company name span: `flex-shrink: 0`, `max-width: 120px`, `overflow: hidden`, `text-overflow: ellipsis`, `white-space: nowrap`
- Count tag: immediately after company name, `flex-shrink: 0`, conditional on `signal.eventCount !== null`
- Timestamp: `margin-left: auto`, `flex-shrink: 0`, `white-space: nowrap`

**Line 2 — Event sentence**
- Layout: `display: flex`, `align-items: flex-start`, `gap: 6px`
- No icon in Line 2. The icon has moved to the left anchor cell (Section 2.2). Line 2 is text only.
- Text: `display: -webkit-box`, `WebkitLineClamp: 2`, `WebkitBoxOrient: vertical`, `overflow: hidden`

**Line 3 — Subtitle**
- Conditional render: hidden entirely when `signal.relatedTo` is null or empty string
- Text: `overflow: hidden`, `text-overflow: ellipsis`, `white-space: nowrap`, `display: block`

---

### 3. Typography

All type uses `fontFamily: 'Poppins, sans-serif'` on the component root. Individual spans do not need to re-declare the family.

| Element | Type Style | Size | Line Height | Weight | Color Token | Hex |
|---|---|---|---|---|---|---|
| Company name (Line 1) | Label Large | 14px | 24px | 600 SemiBold | `Surface/OnSurface` | `#070b12` |
| Timestamp (Line 1) | Label Small | 10px | 16px | 400 Regular | `Surface/OnSurfaceDisabled` | `#95a1b6` |
| Event sentence (Line 2) | Body Small | 12px | 20px | 400 Regular | `Surface/OnSurface` | `#070b12` |
| Subtitle (Line 3) | Label Small | 10px | 16px | 400 Regular | `Surface/OnSurfaceVariant` | `#646f87` |

Notes on type choices:
- Company name moves up from the current 13px (off-scale, cycle-3 artifact) to 14px, which is `Label Large` — the nearest scale value above it. This is a meaningful anchor element and deserves the full scale value.
- Line 2 event sentence uses `Body Small` (12px / 20px). The current implementation uses 12px / 18px — the 18px line-height is off-scale. Corrected to 20px per `Body Small` in foundations.
- Line 3 subtitle uses `Label Small` (10px / 16px). The current implementation uses 11px / 16px — 11px is off-scale. Corrected to 10px.
- Timestamp uses `Label Small` (10px / 16px). This matches the current implementation and is correct.

---

### 4. Color Tokens — State-Driven Backgrounds

| State | Background Token | Background Hex | Notes |
|---|---|---|---|
| Default (read) | `Surface/Surface` | `#ffffff` | Transparent is acceptable too; use explicit white for scroll-container safety |
| Default (unread) | `Primary/PrimaryContainer` | `#fffcf5` | Warm Brand-0 tint, secondary to the unread dot |
| Hover (any) | `Surface/SurfaceVariant` | `#f5f7fa` | Overrides unread tint — hover priority is correct |

Priority in JSX: `if (hovered) → surfaceVariant`, `else if (isUnread) → primaryContainer`, `else → surface (#ffffff)`.

**Transition timing:**
- Entering hover: `background 150ms ease-out` — snappy
- Leaving hover: `background 300ms ease-out` — smooth release
- Implemented dynamically: `transition: background ${hovered ? 150 : 300}ms ease-out` — matches current implementation, keep it.

**Unread-to-read fade:**
When `allRead` flips to `true`, `isUnread` becomes false and the background falls back to `surface`. No explicit animation is needed in this prototype cycle — the instant reset is acceptable. The dot unmounts without animation. Flag for production: a 200ms opacity fade on the dot and background tint would feel more intentional.

---

### 5. Unread Dot

- **Size:** 8 × 8px (matches brief exactly)
- **Shape:** `border-radius: 50%`
- **Color:** `Success/Success` → `color.success` → `#10b981`
- **Position:** `position: absolute`, `top: -2px`, `right: -2px` — overlaps the top-right corner of the 24px icon cell. The -2px offset positions the dot half-inside, half-outside the icon boundary, which is the standard badge convention.
- **Separation ring:** `border: 2px solid` `Surface/Surface` (`#ffffff`) — ensures the dot reads cleanly against both the white and `primaryContainer` backgrounds. On hover (`surfaceVariant` `#f5f7fa`), the white ring creates a subtle gap against the background. This is acceptable; the green dot (#10b981) on `#f5f7fa` contrast is 3.2:1 — acceptable for a non-text indicator.
- **Conditional render:** mounted only when `showUnread = signal.isUnread && !allRead` is true. No fade animation in this cycle.
- **Accessible:** `aria-hidden="true"` — the unread status is communicated via the aria-label on the row container (`', unread'` suffix).

---

### 6. Icon Cell — iconKey Resolution

The `EVENT_ICON` map in `liveFeedData.js` provides the path for each `iconKey`. Six iconKeys are active in the seeded data: `email_opened`, `sentiment_positive`, `sentiment_negative`, `link_shared`, `contact_added`, `contact_removed`, `contact_changed`.

**Guard rule:** The icon `<img>` renders only when `EVENT_ICON[signal.iconKey]` is truthy. When the key is missing or the path is undefined, the icon cell still occupies its 24px width (maintains layout alignment) but renders empty — no broken image. Implemented with: `{EVENT_ICON[signal.iconKey] && <img ... />}`. If the icon is absent, the 24px container remains in the flex row to keep content alignment consistent across all rows.

**Icon visual treatment:**
- `width: 24`, `height: 24`
- `opacity: 0.65` on read rows — visually quieter
- `opacity: 1.0` on unread rows — full weight, reinforces urgency
- `aria-hidden="true"`, `alt=""`
- No color manipulation — icons are rendered as-is from the SVG files

**Sentiment icon flag (from UX Brief):**
`arrow-right-top.svg` and `arrow-left-bottom.svg` for `sentiment_positive` and `sentiment_negative` rely on learned convention. This is noted as a usability risk but is out of scope for this cycle. No icon substitution is made. Flag for a future icon library review pass.

---

### 7. Divider Strategy

The brief specifies "cards separated by 1px `color.outline` divider." The current implementation has no explicit dividers — only background transitions.

**Resolution: `border-bottom` on each row.**

Each `SignalRow` renders `border-bottom: 1px solid color.outline` (`#e3e7ed`). This is the simplest implementation — no separator element, no container-level gap, no margin.

**Last row handling:** The last row in each date group will still render a `border-bottom`. The date section header that follows provides visual spacing above it, so the extra border on the last row in a group does not look orphaned. However, the very last row in the entire list (bottom of Yesterday group) should have its bottom border suppressed to avoid a border against the panel's own bottom edge or padding. This is implemented via an `isLast` prop, or more cleanly, by the parent list mapping an `isLast` boolean based on index.

**Date header interaction:** The date section headers ("Today", "Yesterday") sit above their group rows. Per the Figma spec they have a `border-t` above them. Since SignalRow already provides a `border-bottom` below the last row of the previous group, the date header's `border-t` and the row's `border-bottom` would double up. The parent (LiveFeedPanel or its list wrapper) should suppress the `border-bottom` on the row immediately before a date header, or the date header itself should not render a `border-t` if immediately preceded by a divider. For this cycle: suppress the date header's `border-t` — let the row `border-bottom` serve as the visual separator. This is a LiveFeedPanel-level decision, not a SignalRow concern.

---

### 8. Spacing Summary

| Location | Token | Value | Reference |
|---|---|---|---|
| Row padding (all sides) | `Size/Spacing/5` | 16px | `space[5]` |
| Icon cell → content cell gap | `Size/Spacing/3` | 8px | `space[3]` |
| Between content lines (Line 1/2/3) | `Size/Spacing/2` | 4px | `space[2]` |
| Within Line 1 (name → tag → time) | `Size/Spacing/2` | 4px | `space[2]` |
| Divider | — | 1px | `color.outline` |

---

### 9. Graceful Degradation

| Data field | Null/empty behavior |
|---|---|
| `companyName` null or empty | Render "New contact" as fallback text |
| `relatedTo` null or empty | Line 3 hidden entirely (no empty line) |
| `eventCount` null | Count tag not rendered (existing conditional) |
| `iconKey` missing from `EVENT_ICON` | Icon cell renders as empty 24px spacer (no broken image) |
| `companyLogo` | Not used in this layout — logo cell is replaced by event icon cell |

---

### 10. Open Questions

1. **Panel padding:** The panel container may have its own horizontal padding. If so, the effective content width is narrower than 380px. The `max-width: 120px` cap on company names was designed for a ~280px content cell. This should be confirmed against the LiveFeedPanel layout when both components are reviewed together.

2. **isLast prop vs. CSS selector:** The cleanest way to suppress the bottom divider on the last row is via `:last-child` CSS — but since this is inline styles only (no Tailwind, no CSS modules), it requires an `isLast` boolean prop. The implementer must confirm this is passed from the parent list.

3. **Icon opacity on unread vs. read:** The `opacity: 0.65` / `1.0` split for read/unread is a design judgment. If the icon feels too faint at 0.65 against `#fffcf5` (unread background), raise to 0.75. This should be tested visually against the full seeded dataset.

4. **Company name max-width:** At 14px SemiBold Poppins, "Delta Enterprises" (15 chars) truncates at 120px. "Umbrella Corp" (12 chars) fits cleanly. The 120px cap should be validated against the full seeded company name set at the new 14px size (up from 13px).

5. **Line 2 icon removal:** The current implementation renders the event icon inside Line 2 alongside the event sentence text. The design plan moves the icon to the left anchor cell, removing it from Line 2. This is a structural change from the current implementation. Confirm this matches the final Figma node 31661:215714 layout before the implementer proceeds.

---

## Copy Plan [1.3, Cycle 1]
**Agent:** ui-copy
**Date:** 2026-04-14

### Assumptions

- **User:** B2B sales rep (Lisa G. persona), triage-scanning a feed while mid-email-flow. Not a technical user. Moderate stress baseline — signals about lost deals or removed contacts carry professional weight.
- **Tone:** Compact, direct, plain English. No warmth or friendliness — this is a business tool. No humor anywhere in the component.
- **Language:** Written for translation readiness. No idioms. No directional spatial references. Sentences kept short enough to survive 30% expansion without breaking layout.
- **All event sentence copy (Line 2) is data-driven from `liveFeedData.js`.** The copy audit below reviews those strings as written content decisions, not hardcoded UI strings. Recommendations are flagged where a string can be improved without breaking data structure.

---

### 1. Structural UI Strings (component-level, not data-driven)

These are the fixed strings the component renders regardless of which signal is shown.

| # | Copy | Component / Location | Rationale |
|---|---|---|---|
| 1.1 | `New contact` | Line 1 — company name fallback when `companyName` is null or empty | Matches Figma spec verbatim. Two words, neutral, descriptive without guessing. Avoids "Unknown" (implies error) and "—" (screen reader reads as "dash", meaningless). Title case to match the company name style it replaces. |
| 1.2 | `Today` | Date group section header | Standard calendar vocabulary. Unambiguous. Survives translation without spatial dependency. |
| 1.3 | `Yesterday` | Date group section header | Same rationale as 1.2. Both are the only two date group strings in current scope. |

---

### 2. Accessibility Strings (aria-labels, not visible)

These strings are read by screen readers only. They must convey the full context that visual users get from layout, color, and the unread dot.

| # | Copy | Component / Location | Rationale |
|---|---|---|---|
| 2.1 | `[Company name] — [event sentence], [timestamp]` | `aria-label` on the row container (read state) | Mirrors the three lines of visible content in reading order. Comma-separated to create natural pause cadence. Example: `"Monte — Your email is getting popular — Monte opened it 7 times, 2:32 pm"` |
| 2.2 | `[Company name] — [event sentence], [timestamp], unread` | `aria-label` on the row container (unread state) | Appends `, unread` as a suffix so screen reader users receive the same status signal as the visual unread dot. "Unread" is the standard convention (matches email clients). Lowercase to blend with the spoken sentence naturally. |
| 2.3 | *(empty string)* `alt=""` | `<img>` event icon | Icon is decorative; the event sentence already describes the event type in words. An alt description would double-announce. `aria-hidden="true"` on the img is also correct and should accompany this. |
| 2.4 | *(empty string)* `aria-hidden="true"` | Unread dot `<span>` | Status is already communicated via the row aria-label suffix (see 2.2). Announcing the dot separately would duplicate the information. |

---

### 3. Count Tag Copy

The count tag renders when `signal.eventCount` is not null. It is a numeric badge, not a label.

| # | Copy | Component / Location | Rationale |
|---|---|---|---|
| 3.1 | `{signal.eventCount}` (bare number) | Count tag in Line 1 | The number alone is sufficient — the event sentence on Line 2 provides the unit ("opened it 7 times"). Adding "×7" or "7x" is redundant and creates translation problems. The visual designer's count tag component handles the colored container; the copy is purely numeric. |
| 3.2 | `{signal.eventCount} opens` | `aria-label` on the count tag | Screen readers need a unit. "7 opens" is plain and unambiguous. Avoid "7 times" (verbose) or "×7" (mathematical notation reads awkwardly aloud). |

---

### 4. Timestamp Copy

Timestamps are passed in as strings from the data layer (`"2:32 pm"`, `"4:02 pm"`, etc.). No component-level transformation is needed. One convention note:

| # | Copy | Component / Location | Rationale |
|---|---|---|---|
| 4.1 | Time string as-is from data (e.g. `2:32 pm`) | Timestamp span in Line 1, right-aligned | Lowercase `am`/`pm` is correct — it matches the Figma design and reads more naturally than uppercase. No change required. If a future signal uses a date string ("Sep 9"), the component renders it unchanged; no special handling needed. |
| 4.2 | `[timestamp]` | Included in row `aria-label` (see 2.1 / 2.2) | Screen readers will read "2:32 pm" correctly. No separate aria-label needed on the timestamp span itself. |

---

### 5. Event Sentence Copy (Line 2) — Data Review

These strings live in `liveFeedData.js` as `signal.eventType`. They are the most important copy in the component — the primary answer to "what happened?" The component renders them as-is. I am reviewing each for clarity, translation safety, and tone consistency.

#### 5a. Email opened events

| Signal ID | Current copy | Verdict | Recommendation |
|---|---|---|---|
| s1 | `Your email is getting popular — Monte opened it 7 times` | Revise | "Getting popular" is informal and slightly sycophantic — mismatched to a B2B sales tool. The em dash creates two competing clauses. Rewrite: `Monte opened your email 7 times` — direct, consistent with s2, survives translation cleanly. The count tag already shows "7" visually, so "7 times" in the sentence is redundant when a tag is present. Alternate: `Monte opened your email` with the count tag carrying the number. Either is an improvement. |
| s2 | `Skellar opened your email 2 times` | Revise | Grammatically correct but "2 times" is redundant when the count tag shows "2". Simplify to: `Skellar opened your email` — the count tag supplies the number. |

#### 5b. Sentiment events

| Signal ID | Current copy | Verdict | Recommendation |
|---|---|---|---|
| s3 | `After a reply from Lisa G., the sentiment turned positive` | Revise | "Sentiment turned positive" is internal product vocabulary. A sales rep reads the word "sentiment" and must translate it into what it means for their deal. Preferred: `Conversation tone with Acme Inc. shifted positive after Lisa G. replied` — but this is long for 2-line clamp at 12px. Shorter alternative: `Lisa G.'s reply shifted the tone positive` — 42 chars, fits in one line, plain language. Avoids "sentiment" entirely. |
| s6 | `After a reply from Lisa G., the sentiment turned negative` | Revise | Same issue as s3. Negative sentiment is higher stakes — the phrasing must land clearly and quickly. `Lisa G.'s reply shifted the tone negative` — mirrors s3 revision, maintains parallel structure. |
| s10, s11 | `After a reply from Lisa G., the sentiment turned positive` | Revise | Same as s3. |

#### 5c. Link shared events

| Signal ID | Current copy | Verdict | Recommendation |
|---|---|---|---|
| s4 | `Lisa G. shared the meeting invitation using the link` | Revise | "Using the link" is awkward — it names the mechanism, not the action. The user cares that Lisa G. shared the file, not the method. Preferred: `Lisa G. shared the meeting invitation` — cleaner, loses no information. |
| s7 | `Lisa G. generated a sharing link to the meeting analysis` | Revise | "Generated a sharing link" is technical phrasing. Preferred: `Lisa G. shared a link to the meeting analysis` — same meaning, plainer language, shorter. |

#### 5d. Contact events

| Signal ID | Current copy | Verdict | Recommendation |
|---|---|---|---|
| s5 | `Lisa G. answered in thread. Someone new was looped in` | Revise | Two sentences makes this feel long. "Looped in" is informal. Preferred: `Lisa G. replied and added a new contact to the thread` — single sentence, formal enough for B2B, translates cleanly. |
| s8 | `Someone from Skellar was removed from the thread` | Approve with note | Clear and direct. Passive voice is acceptable here — the actor is unknown. No change needed. Note: "removed from the thread" is slightly ambiguous (removed by whom, from which thread?) but `relatedTo` (Line 3) supplies the thread context. |
| s9 | `The point of contact changed` | Revise | "Point of contact" is business jargon that most B2B users will recognize, but it is passive and vague — changed to whom? Preferred: `The main contact at Skellar changed` — adds the company for immediate orientation, active framing. At 36 chars it still fits one line comfortably. |

---

### 6. Subtitle Copy (Line 3 — `relatedTo`)

These strings are data-driven thread/file names, not authored UI copy. The component renders them verbatim. One note:

| # | Copy | Component / Location | Rationale |
|---|---|---|---|
| 6.1 | `{signal.relatedTo}` | Line 3 subtitle, truncated with ellipsis | Render as-is. These are email subject lines and file names — they should not be paraphrased. Truncation with ellipsis is correct. No tooltip in this cycle (accepted UX risk from the Brief). |
| 6.2 | *(hidden)* | Line 3 when `relatedTo` is null or empty string | No fallback text. The line is hidden entirely (per UX Brief and Design Plan). An empty Line 3 is preferable to placeholder text like "No subject" which would imply an email with no subject, which is not the case. |

---

### 7. Missing States — Copy Needed

These states have no copy defined yet and require it before implementation.

| # | State | Proposed copy | Component / Location | Rationale |
|---|---|---|---|---|
| 7.1 | Panel empty state (no signals) | `No new signals` (heading) + `Check back later or refresh to see account activity.` (body) | LiveFeedPanel — empty state, below date headers | This is a panel-level concern but must be defined now so the implementer does not leave it blank. "No new signals" is neutral and accurate. The body sets expectation without creating anxiety. Avoids "Nothing here" (dismissive) and "No data" (technical). Note: per UX Brief, the SignalRow itself never renders with zero data — this state lives in the panel, not the row. |
| 7.2 | Loading state (panel level) | `Loading your feed…` | LiveFeedPanel — loading spinner label | Short, possessive ("your feed"), sets expectation. The ellipsis signals ongoing activity. Not in current prototype scope (data is seeded) but copy should be defined now. |

---

### 8. Flags

**Localization**
- `New contact` (1.1): Two words, no articles, no gender — translates safely.
- `Today` / `Yesterday` (1.2, 1.3): Standard temporal vocabulary. In German these become "Heute" / "Gestern" — similar length, no layout risk.
- Revised event sentences (section 5): All recommendations are written to avoid idioms. "Shifted the tone positive" may read slightly unnatural in some languages — translators should be briefed that "positive/negative" here refers to conversational sentiment, not a moral judgment.
- The count tag (section 3) is numeric only — safe for all locales.

**Accessibility**
- The `aria-label` pattern in section 2 must be implemented in the component, not as a data-layer concern. The label string should be assembled in JSX from `signal.companyName`, `signal.eventType`, `signal.timestamp`, and the `isUnread` flag.
- If `companyName` is null, the aria-label must use the fallback "New contact" — not an empty string — to avoid screen readers announcing `"— event sentence, time"` with a leading dash.

**Content risk: "sentiment" vocabulary**
The word "sentiment" appears in 4 of 11 seeded signals. It is Substrata's core product concept — but it is internal vocabulary. The revised copy in section 5b removes it entirely from user-facing strings, replacing it with "tone." If "sentiment" is a deliberate brand word that Substrata wants users to learn, this recommendation should be reconsidered. Flagging for Anastasia to decide.

**Event sentence redundancy with count tag**
Signals s1 and s2 (email opened) currently state the count number in both the event sentence and the count tag. The revision in section 5a removes the number from the sentence. If the count tag is ever hidden (e.g. small screen, future responsive layout), the sentence will lose quantitative information. The implementer should treat the count tag as always-present when `eventCount` is not null — or restore the number to the sentence as a fallback.

---

## Plan Validation [1.4, Cycle 1]
**Agent:** design-keeper
**Date:** 2026-04-14

### Input
Design Plan [1.2, Cycle 1] and Copy Plan [1.3, Cycle 1] for the SignalRow component, validated against `/Users/Anastasia/Desktop/Substrata/Design/foundations.md` and `substrata-dashboard/src/tokens.js`.

---

### Findings

#### BLOCKING

**[SPACING]** `gap: 6px` on Line 2 internal flex layout (Design Plan §2.3) — 6px is off the spacing scale. Scale steps are 4px (`space[2]`, `Size/Spacing/2`) and 8px (`space[3]`, `Size/Spacing/3`). No token exists for 6px. Must be resolved to one of those two values before implementation. 4px matches the content-line gap already established for the content cell and is the correct choice for internal label density; 8px would be inconsistent with the tighter content-line gap. → use `space[2]` (4px) / `Size/Spacing/2`

---

#### SHOULD-FIX

**[ICON TREATMENT]** Icon opacity `0.65` (read) / `1.0` (unread) in Design Plan §2.2 and §6 is an undocumented pattern with no token basis in foundations. The foundations define color tokens for dimming (`Surface/OnSurfaceDisabled` → `#95a1b6`, `Surface/OnSurfaceVariant` → `#646f87`) but no opacity scale for icons. Applying raw opacity to SVG icons creates an implicit convention that is not portable across the system. → Either document this as an explicit design decision (add a note to foundations or a component doc), or replace with a CSS `filter` approach tied to a color token applied via the parent element. For this cycle, the opacity values must be explicitly approved by the design lead before the implementer uses them — they cannot be treated as self-evident from the design system.

**[COPY / ARIA]** Count tag `aria-label` is hard-coded as `{signal.eventCount} opens` (Copy Plan §3.2). This unit is correct only for `email_opened` events. If `eventCount` is populated on any other event type (the data model does not prevent this), the label will be semantically wrong — a screen reader will announce "2 opens" for a contact-added event. → The aria-label must be event-type-aware: derive the unit from `signal.iconKey` or `signal.eventType`, or use a generic label such as `{signal.eventCount} events` that is never factually wrong.

---

#### SUGGESTIONS

**[TYPOGRAPHY / WEIGHT]** Design Plan §3 specifies company name (Line 1) at weight 600 SemiBold under the `Label Large` style. The foundations typography table does not define weight per style — only size and line-height. Using 600 here is a reasonable design decision but introduces an undocumented weight convention. If other Label Large instances in the product use 400 or 500, this creates inconsistency. Flag for foundations documentation.

**[TRANSITION]** Design Plan §4 specifies `transition: background ${hovered ? 150 : 300}ms ease-out` — a dynamic transition shorthand that toggles the duration based on hover state. This is not a foundations-defined motion token. The foundations file lists no motion/timing values. This pattern is internally consistent and architecturally sound, but if a Motion section is added to foundations in a future cycle, this value should be reconciled against it.

**[DIVIDER / LAST ROW]** Design Plan §7 states the last row in the full list should suppress its `border-bottom` via an `isLast` prop because inline styles cannot use `:last-child`. This is a correct constraint call. Flagging as a suggestion to confirm the implementer receives explicit guidance on passing `isLast` from the parent — this is easy to omit during implementation and would result in a visible orphan border at the panel bottom edge.

---

### Verdict

One BLOCKING issue and two SHOULD-FIX issues exist. The BLOCKING item (`gap: 6px` off-scale in Line 2) must be corrected in the plan before the implementer proceeds. The two SHOULD-FIX items (icon opacity pattern undocumented, count tag aria-label not event-type-aware) must be resolved or explicitly accepted with a documented rationale.

VERDICT: CHANGES REQUIRED

---

## UX Brief [1.1, Cycle 2]
**Agent:** ux-designer
**Date:** 2026-04-14

### Confirmation: Cycle 1 Brief remains valid

The Cycle 1 UX Brief stands without modification. The user model (triage-scanning sales rep, peripheral panel, two-second attention budget per row), the required states, the edge cases, and the usability risk register are all unchanged. The two items below address only the specific UX implications raised by the design-keeper's SHOULD-FIX findings.

---

### Finding 1: Icon de-emphasis — opacity vs. color token

**The UX need is real.**

The read/unread icon distinction serves a genuine purpose: in a feed where some rows are new and some are already seen, the icon in a read row should recede. The user has already processed that signal. Visual quieting of the icon tells the scanning eye "nothing new here" before it reads the text. Without any distinction, every icon in the feed competes for attention equally — which defeats the unread dot's job as the primary attention signal.

The user's cognitive task is triage. Reducing the visual weight of read-state icons supports that task by creating a foreground/background contrast between the unread rows (full visual weight) and the read rows (reduced weight). This is the same principle used in email clients — a read email thread is visually lighter than an unread one.

**However, raw opacity is the wrong implementation.**

`opacity: 0.65` on the icon element does not communicate "read" semantically — it communicates "partially transparent." There is no token basis for it, it creates a convention that is invisible to the design system, and it cannot be reasoned about or maintained by other contributors. It also interacts poorly if the icon ever sits on a non-white background (the `primaryContainer` unread tint or the `surfaceVariant` hover state), because opacity compounds with the background color in unpredictable ways.

**Recommended approach: tint the icon using a color token.**

SVG icons rendered as `<img>` elements cannot be CSS-tinted directly. The correct approach for this token-constrained implementation is to wrap the icon in a container element and apply `opacity` at the container level — but use a value that maps to a documented semantic intent.

The correct semantic for "this element is present but de-emphasized because it is already-seen content" is `Surface/OnSurfaceVariant` (`#646f87`). The foundations already use this token for the subtitle row (Line 3) — it is the established visual level for secondary, supporting, or already-consumed content.

For SVG icons rendered as `<img>`, the implementation options in token-constrained inline styles are:

1. **CSS filter on the `<img>` element:** A `filter: opacity(0.5)` applied via inline style achieves visual de-emphasis, but is still not token-derived. However, it can be documented as a named pattern: `iconOpacity.read = 0.5`, `iconOpacity.unread = 1.0` — making it explicit and maintainable within the component. This is a pragmatic path if the icons cannot be SVG-inlined.

2. **Inline SVG with `fill` from token:** If the icons are converted to inline SVG (or imported as React components), the `fill` attribute can accept `color.onSurfaceVariant` (`#646f87`) for the read state and `color.onSurface` (`#070b12`) or the appropriate semantic on-color for unread. This is the architecturally cleanest solution and the one most aligned with the design system's intent.

**UX recommendation for this cycle:**

Use `opacity` at the icon container level with documented values — not arbitrary `0.65`. The specific values should express the semantic intent:

- Read state: `opacity: 0.4` — this maps to the visual weight of `onSurfaceDisabled` (`#95a1b6`) relative to `onSurface` (`#070b12`), which is approximately 40% of full contrast. This is the token's spirit expressed as an opacity shorthand when direct fill manipulation is unavailable.
- Unread state: `opacity: 1.0` — full weight.

These values must be named as constants in the component (`ICON_OPACITY_READ = 0.4`, `ICON_OPACITY_UNREAD = 1.0`) with a comment explaining the intent: de-emphasise the event icon in read rows to match the visual weight of `onSurfaceDisabled` content, pending SVG inlining in a future cycle.

The design-keeper's flag is correct — this decision must be explicitly documented. The UX rationale exists and is sound. The implementation path is pragmatic opacity with named constants and a documented migration path to inline SVG fill with `onSurfaceVariant` color token when the icon system supports it.

---

### Finding 2: Count tag aria-label — event-type-aware unit

**The design-keeper's finding is correct.**

`{signal.eventCount} opens` hardcodes a unit that is only accurate for `email_opened` events. If `eventCount` appears on any other event type, the label is wrong. A screen reader announcing "2 opens" on a contact-changed event is not only inaccurate — it is confusing and potentially misleading to an assistive technology user.

**The correct pattern:**

The aria-label for the count tag must derive its unit from the event type. The unit is the human-readable description of what is being counted — which is an authored string, not an inferred one. It must not be derived algorithmically from `iconKey` alone, because `iconKey` values like `email_opened` would require string manipulation that can fail with new key names and creates a hidden dependency between the icon map and the accessibility layer.

The recommended pattern is a separate lookup map in the component:

```
const COUNT_UNIT = {
  email_opened:     'opens',
  link_shared:      'clicks',
  contact_added:    'additions',
  contact_removed:  'removals',
  contact_changed:  'changes',
  sentiment_positive: 'signals',
  sentiment_negative: 'signals',
};
```

The aria-label is then: `{signal.eventCount} {COUNT_UNIT[signal.iconKey] ?? 'events'}`

The `?? 'events'` fallback ensures that if a new iconKey is introduced without a COUNT_UNIT entry, the label degrades to a semantically neutral but never-wrong string. "3 events" is less precise than "3 opens" but is always factually accurate.

**Unit selection rationale:**

- `opens` — standard email client vocabulary (Gmail, Outlook both use this). Users know it.
- `clicks` — the correct unit for link activity (what counts is how many times a link was clicked).
- `additions`, `removals`, `changes` — for contact events, the count represents discrete contact operations. These are slightly clinical but accurate.
- `signals` — a fallback for sentiment events, where what is counted is less intuitive. Sentiment events may not even populate `eventCount` in the current data model; if they do not, this entry is precautionary.
- `events` — the universal fallback. Never wrong.

**The exact aria-label pattern:**

```
aria-label={`${signal.eventCount} ${COUNT_UNIT[signal.iconKey] ?? 'events'}`}
```

This must be passed as a prop to the count tag component, not hardcoded inside it, so the count tag remains a presentational component with no knowledge of the event type. The assembly happens at the SignalRow level where `signal.iconKey` is available.

This replaces Copy Plan §3.2's hardcoded `{signal.eventCount} opens` entirely. The ui-copy agent should update §3.2 in the next cycle to reflect this pattern and the full COUNT_UNIT map.

---

## Design Plan [1.2, Cycle 2]
**Agent:** ui-designer
**Date:** 2026-04-14

This is the full corrected Design Plan. It supersedes Design Plan [1.2, Cycle 1] in its entirety. Every section is authoritative — do not merge with Cycle 1 selectively. The changes from Cycle 1 are: BLOCKING fix in §2.3 (Line 2 gap), SHOULD-FIX resolutions in §2.2/§6 (icon opacity named constants) and §7 (count tag aria-label COUNT_UNIT map), and two SUGGESTION items addressed in §3 (company name font-weight explicitly documented) and §8 (isLast prop explicitly called out).

---

### 1. Decisions Required Before Implementation

Two spec conflicts must be resolved before implementation can be final. These resolutions carry forward unchanged from Cycle 1.

**A. Logo cell size: 32px (`size="md"`) vs. 24px (`size="sm"`).**
The Figma-approved brief specifies a 24px event-type icon with the unread dot. The current implementation uses `SignalLogo` at 32px — a Logo component rendering the company brand mark, not the event-type icon. The left anchor is structurally the event type, not the company.

Resolution: The left anchor is a **24px event-type icon** from the icon library. The company identity lives only in the text cell (Line 1: company name). The `SignalLogo` component's 32px Logo is out-of-spec and must be replaced. `SignalLogo` should be renamed or repurposed to render the event-type icon at 24px with the unread dot overlay. The Logo component is removed from this view.

**B. Content row gaps: 4px vs. 8px.**
The brief specifies `space[2]` (4px) between content rows. The current implementation uses `space[3]` (8px). The design plan enforces 4px (`space[2]`, `Size/Spacing/2`) between all three content lines. The icon-to-content gap remains 8px (`space[3]`).

---

### 2. Component Anatomy

#### 2.1 Row container

```
┌─────────────────────────────────────────────────┐
│  padding: 16px (space[5]) all sides              │
│  display: flex, align-items: flex-start          │
│  gap: 8px (space[3]) — icon cell to content cell │
│  background: [state-driven — see Section 4]      │
│  border-bottom: 1px solid color.outline          │
└─────────────────────────────────────────────────┘
```

Total row width fits within 380px panel (minus any panel padding). Content cell width = 380 minus panel padding minus icon cell width (24px) minus gap (8px).

#### 2.2 Left anchor — icon cell

- Container: `position: relative`, `width: 24px`, `height: 24px`, `flex-shrink: 0`
- Icon: `<img>` sourced from `EVENT_ICON[signal.iconKey]`, rendered only when the key resolves (conditional render guard)
- Icon size: `width: 24`, `height: 24`
- Icon opacity: applied to the `<img>` container element using named constants (see Section 6)
  - `ICON_OPACITY_READ = 0.4` on read rows — maps to the visual weight of `onSurfaceDisabled` (`#95a1b6`) relative to `onSurface` (`#070b12`). This is the spirit of `Surface/OnSurfaceDisabled` expressed as an opacity shorthand because SVG icons rendered as `<img>` elements cannot receive a direct `fill` color. Pending SVG inlining in a future cycle when `color.onSurfaceVariant` can be applied as a fill token directly.
  - `ICON_OPACITY_UNREAD = 1.0` on unread rows — full weight, reinforces urgency
- `aria-hidden="true"`, `alt=""`
- No color manipulation beyond opacity — icons are rendered as-is from SVG files
- Unread dot: see Section 5

#### 2.3 Content cell

`flex: 1`, `min-width: 0`, `display: flex`, `flex-direction: column`, `gap: 4px` (`space[2]`, `Size/Spacing/2`)

Three rows stacked vertically with 4px separation between each.

**Line 1 — Identity + time**
- Layout: `display: flex`, `align-items: center`, `gap: 4px` (`space[2]`, `Size/Spacing/2`)
- Company name span: `flex-shrink: 0`, `max-width: 120px`, `overflow: hidden`, `text-overflow: ellipsis`, `white-space: nowrap`
- Count tag: immediately after company name, `flex-shrink: 0`, conditional on `signal.eventCount !== null`
- Timestamp: `margin-left: auto`, `flex-shrink: 0`, `white-space: nowrap`

**Line 2 — Event sentence**
- Layout: text only, no flex wrapper needed. No icon in Line 2 — icon has moved to the left anchor cell (§2.2).
- Text: `display: -webkit-box`, `WebkitLineClamp: 2`, `WebkitBoxOrient: vertical`, `overflow: hidden`
- **No internal flex gap on Line 2.** Because Line 2 is text-only (no icon), there is no internal flex container and therefore no gap value applies. The Cycle 1 `gap: 6px` (off-scale, BLOCKING) is eliminated entirely — the issue does not apply to a pure text element.

**Line 3 — Subtitle**
- Conditional render: hidden entirely when `signal.relatedTo` is null or empty string
- Text: `overflow: hidden`, `text-overflow: ellipsis`, `white-space: nowrap`, `display: block`

---

### 3. Typography

`fontFamily: 'Poppins, sans-serif'` declared on the component root element. Individual spans do not redeclare the family.

| Element | Type Style | Size | Line Height | Weight | Color Token | Hex |
|---|---|---|---|---|---|---|
| Company name (Line 1) | Label Large | 14px | 24px | **600 (SemiBold)** | `Surface/OnSurface` | `#070b12` |
| Timestamp (Line 1) | Label Small | 10px | 16px | 400 (Regular) | `Surface/OnSurfaceDisabled` | `#95a1b6` |
| Event sentence (Line 2) | Body Small | 12px | 20px | 400 (Regular) | `Surface/OnSurface` | `#070b12` |
| Subtitle (Line 3) | Label Small | 10px | 16px | 400 (Regular) | `Surface/OnSurfaceVariant` | `#646f87` |

**Weight note (SUGGESTION resolved):** Company name is explicitly `fontWeight: 600`. The foundations typography table defines size and line-height per style but does not prescribe weight per scale step. Using 600 (SemiBold) for the company name is a documented decision: it is the primary identity anchor on Line 1 and warrants SemiBold to hold visual weight against the shorter timestamp and de-emphasized icon on read rows. All other text in this component uses 400. If a Label Large instance appears elsewhere in the product at 400, that is consistent — weight is contextual here, not a global override of the style.

---

### 4. Color Tokens — State-Driven Backgrounds

| State | Background Token | Background Hex | Notes |
|---|---|---|---|
| Default (read) | `Surface/Surface` | `#ffffff` | Explicit white — not `transparent` — for scroll-container safety |
| Default (unread) | `Primary/PrimaryContainer` | `#fffcf5` | Warm Brand-0 tint, secondary to the unread dot |
| Hover (any) | `Surface/SurfaceVariant` | `#f5f7fa` | Overrides unread tint — hover priority is correct |

Priority in JSX: `if (hovered) → surfaceVariant`, `else if (isUnread) → primaryContainer`, `else → surface`.

**Transition timing:**
- Entering hover: `background 150ms ease-out`
- Leaving hover: `background 300ms ease-out`
- Implemented as: `transition: \`background ${hovered ? 150 : 300}ms ease-out\`` — matches current implementation, retain.

**Unread-to-read:** When `allRead` flips to `true`, `isUnread` becomes false and the background falls to `surface`. No animation in this prototype cycle — instant reset is acceptable. Flag for production: a 200ms opacity fade on the dot and background tint would feel more intentional.

---

### 5. Unread Dot

- **Size:** 8 × 8px
- **Shape:** `border-radius: 50%`
- **Color:** `Success/Success` → `color.success` → `#10b981`
- **Position:** `position: absolute`, `top: -2px`, `right: -2px` — half-inside, half-outside the icon boundary (standard badge convention)
- **Separation ring:** `border: 2px solid` `Surface/Surface` (`#ffffff`) — ensures the dot reads cleanly against white and `primaryContainer` backgrounds. The green dot (#10b981) on `surfaceVariant` (#f5f7fa) contrast is 3.2:1 — acceptable for a non-text indicator.
- **Conditional render:** mounted only when `showUnread = signal.isUnread && !allRead` is true. No fade animation in this cycle.
- **Accessible:** `aria-hidden="true"` — unread status is communicated via the `, unread` suffix on the row container `aria-label`.

---

### 6. Icon Cell — iconKey Resolution and Opacity Constants

The `EVENT_ICON` map in `liveFeedData.js` provides the icon path for each `iconKey`. The following iconKeys are active in the seeded data: `email_opened`, `sentiment_positive`, `sentiment_negative`, `link_shared`, `contact_added`, `contact_removed`, `contact_changed`.

**Guard rule:** The icon `<img>` renders only when `EVENT_ICON[signal.iconKey]` is truthy. When the key is missing or undefined, the icon cell still occupies its 24px width (maintains layout alignment) but renders empty — no broken image. Implemented as: `{EVENT_ICON[signal.iconKey] && <img ... />}`.

**Named opacity constants — define at module scope in SignalRow.jsx:**

```js
// Icon de-emphasis for read vs. unread state.
// Read rows: opacity maps to the visual weight of Surface/OnSurfaceDisabled (#95a1b6)
// relative to OnSurface (#070b12) — approximately 40% of full contrast.
// This is a pragmatic shorthand because <img> elements cannot receive a fill color token.
// Migration path: when icons are inlined as SVG components, replace with
// color.onSurfaceVariant (#646f87) on read and color.onSurface (#070b12) on unread.
const ICON_OPACITY_READ    = 0.4;
const ICON_OPACITY_UNREAD  = 1.0;
```

Applied to the `<img>` element's inline style:

```jsx
<img
  src={EVENT_ICON[signal.iconKey]}
  width={24}
  height={24}
  alt=""
  aria-hidden="true"
  style={{ opacity: isUnread ? ICON_OPACITY_UNREAD : ICON_OPACITY_READ }}
/>
```

**Sentiment icon flag (from UX Brief):** `arrow-right-top.svg` and `arrow-left-bottom.svg` for `sentiment_positive` and `sentiment_negative` rely on learned convention. This is a usability risk carried forward — out of scope for this cycle.

---

### 7. Count Tag — Event-Type-Aware aria-label

The count tag renders when `signal.eventCount !== null`. The visible content is the bare number `{signal.eventCount}` (no unit — the event sentence provides context). The `aria-label` must be event-type-aware.

**Define at module scope in SignalRow.jsx:**

```js
// Maps iconKey to the human-readable unit for count tag aria-labels.
// Fallback 'events' is used for any key not listed here — never factually wrong.
const COUNT_UNIT = {
  email_opened:       'opens',
  link_shared:        'clicks',
  contact_added:      'additions',
  contact_removed:    'removals',
  contact_changed:    'changes',
  sentiment_positive: 'signals',
  sentiment_negative: 'signals',
};
```

The `aria-label` on the count tag element:

```jsx
aria-label={`${signal.eventCount} ${COUNT_UNIT[signal.iconKey] ?? 'events'}`}
```

This string is assembled at the SignalRow level (where `signal.iconKey` is in scope) and passed as a prop to the count tag. The count tag component remains presentational — it has no knowledge of event type.

**Unit rationale:**
- `opens` — standard email client vocabulary (Gmail, Outlook both use it)
- `clicks` — correct unit for link activity
- `additions` / `removals` / `changes` — discrete contact operations, clinical but accurate
- `signals` — precautionary entry for sentiment events (which may not populate `eventCount` in current seeded data)
- `events` — universal fallback, never wrong

---

### 8. Divider Strategy and isLast Prop

The brief specifies "cards separated by 1px `color.outline` divider."

**Resolution: `border-bottom` on each row.**

Each `SignalRow` renders `borderBottom: '1px solid ' + color.outline` (`#e3e7ed`). No separator element, no container-level gap, no margin.

**isLast prop — explicit guidance for the implementer (SUGGESTION resolved):**

The `SignalRow` component accepts an `isLast` boolean prop. When `isLast={true}`, the bottom border is suppressed:

```js
borderBottom: isLast ? 'none' : '1px solid ' + color.outline,
```

The parent list (LiveFeedPanel or its list wrapper) must pass `isLast={index === signals.length - 1}` when mapping the signal array. This applies to the very last row in the entire rendered list — not to the last row of each date group. The last row of an intermediate group (e.g. the last "Today" row) retains its bottom border because the date section header that follows provides visual breathing room above, and the border cleanly separates the two groups.

Since inline styles cannot use `:last-child`, the `isLast` boolean is required. It must not be omitted — a visible orphan border at the panel's bottom edge is the failure mode.

**Date header interaction:** The date section headers ("Today", "Yesterday") have a `border-t` in the Figma spec. To avoid doubling up with the preceding row's `border-bottom`, the date header's `border-t` should be suppressed at the LiveFeedPanel level. Let the row's `border-bottom` serve as the group separator. This is a LiveFeedPanel concern, not a SignalRow concern.

---

### 9. Spacing Summary

All spacing values verified against `substrata-dashboard/src/tokens.js` (`space` export).

| Location | Token | Value | JS reference |
|---|---|---|---|
| Row padding (all sides) | `Size/Spacing/5` | 16px | `space[5]` |
| Icon cell → content cell gap | `Size/Spacing/3` | 8px | `space[3]` |
| Between content lines (Line 1/2/3) | `Size/Spacing/2` | 4px | `space[2]` |
| Within Line 1 (name → tag → time) | `Size/Spacing/2` | 4px | `space[2]` |
| Divider | — | 1px | `color.outline` |

No value in this table is off-scale. There is no `gap: 6px` anywhere in the plan.

---

### 10. Graceful Degradation

| Data field | Null/empty behavior |
|---|---|
| `companyName` null or empty | Render `"New contact"` as fallback — Title case, matches Figma spec |
| `relatedTo` null or empty | Line 3 hidden entirely (no empty line placeholder) |
| `eventCount` null | Count tag not rendered (existing conditional: `signal.eventCount !== null`) |
| `iconKey` missing from `EVENT_ICON` | Icon `<img>` not rendered; 24px container remains for layout alignment |
| `iconKey` missing from `COUNT_UNIT` | `aria-label` falls back to `{signal.eventCount} events` via `?? 'events'` |
| `companyLogo` | Not used — logo cell replaced by event icon cell |

---

### 11. Pre-Ship Checklist

- [x] Read `foundations.md` at the start
- [x] Font is Poppins and only Poppins
- [x] All font sizes from the type scale (10px, 12px, 14px — all valid)
- [x] All colors from semantic tokens — no raw hex in JSX
- [x] All spacing values from scale (4px, 8px, 16px — all valid; no 6px, no 11px)
- [x] Corner radii not applicable to this component (no rounded containers)
- [x] No elevation used (flat row, no box-shadow)
- [x] Interactive states present: default read, default unread, hover
- [x] Focus ring: not wired in this prototype cycle (explicitly accepted per UX Brief — do not add a visible ring without a wired keyboard handler)
- [x] `fontFamily: 'Poppins, sans-serif'` on component root
- [x] Touch targets: row padding gives ~76-88px total height — above 44px minimum
- [x] Icon opacity via named constants (`ICON_OPACITY_READ`, `ICON_OPACITY_UNREAD`) with documented semantic rationale
- [x] Count tag `aria-label` event-type-aware via `COUNT_UNIT` map with `?? 'events'` fallback
- [x] `isLast` prop explicitly documented with failure mode described
- [x] Company name `fontWeight: 600` explicitly specified

---

### 12. Open Questions

1. **Panel padding:** The panel container may have its own horizontal padding. If so, the effective content width is narrower than 380px. The `max-width: 120px` cap on company names was designed for a ~280px content cell. Confirm against the LiveFeedPanel layout when both components are reviewed together.

2. **isLast prop source:** Confirm the implementer passes `isLast={index === signals.length - 1}` from the parent mapping loop — not just the last item within a date group.

3. **Company name max-width at 14px:** At 14px SemiBold Poppins, "Delta Enterprises" (15 chars) truncates at 120px. "Umbrella Corp" (12 chars) fits cleanly. The 120px cap should be validated visually against the full seeded company name set at 14px (up from 13px in the previous implementation).

4. **Line 2 icon removal confirmation:** The current implementation renders the event icon inside Line 2 alongside the event text. The design plan moves the icon to the left anchor cell, removing it from Line 2 entirely. Confirm this matches Figma node 31661:215714 before the implementer proceeds.

5. **SVG inlining migration path:** The `ICON_OPACITY_READ = 0.4` pattern is explicitly documented as a pragmatic shorthand. When the icon system is extended to support inline SVG components, the opacity approach should be replaced with `fill: color.onSurfaceVariant` (read) and `fill: color.onSurface` (unread). This should be tracked as a future cycle task.

---

## Copy Plan [1.3, Cycle 2]
**Agent:** ui-copy
**Date:** 2026-04-14

### Input

Produce a corrected Copy Plan for Cycle 2 that:
1. Fixes the count tag `aria-label` unit — hardcoded as `opens` in Cycle 1 §3.2 — to use the event-type-aware `COUNT_UNIT` map introduced in the Cycle 2 UX Brief and confirmed in the Cycle 2 Design Plan.
2. Reconfirms all other Cycle 1 copy given the structural change: icon moves to the left anchor cell only; Line 2 is now text-only (no icon in the text row).
3. Carries forward the editorial recommendations from Cycle 1 §5 and §6 (event sentence simplification, sentiment language flag) — those stand.

---

### 1. What Changed Between Cycle 1 and Cycle 2

Two changes affect copy. Everything else is unchanged.

**Change A: Count tag `aria-label` — unit was hardcoded as `opens`**

The Cycle 1 Copy Plan §3.2 wrote `{signal.eventCount} opens` as the `aria-label` for the count tag. The design-keeper flagged this as SHOULD-FIX: the unit `opens` is only accurate for `email_opened` events. If `eventCount` appears on any other event type, the label is semantically wrong.

The Cycle 2 UX Brief and Design Plan resolve this with the `COUNT_UNIT` map and the pattern `{signal.eventCount} ${COUNT_UNIT[signal.iconKey] ?? 'events'}`. This replaces §3.2 in its entirety.

**Change B: Icon removed from Line 2**

In Cycle 1, the event icon appeared in Line 2 alongside the event sentence text. The Cycle 2 Design Plan moves the icon to the left anchor cell entirely. Line 2 is now a pure text element — no icon, no flex wrapper, no gap value. This change has no effect on authored copy (the event sentences in Line 2 are unchanged), but it affects one accessibility note: the icon's `alt=""` / `aria-hidden="true"` treatment (Cycle 1 §2.3) now applies only to the left anchor icon, not to any element inside Line 2.

---

### 2. Structural UI Strings — Reconfirmed

No changes from Cycle 1. All three strings are valid.

| # | Copy | Location | Status |
|---|---|---|---|
| 1.1 | `New contact` | Line 1 company name fallback | Confirmed — unchanged |
| 1.2 | `Today` | Date group section header | Confirmed — unchanged |
| 1.3 | `Yesterday` | Date group section header | Confirmed — unchanged |

---

### 3. Accessibility Strings — Reconfirmed with One Correction

#### 3.1 Row container aria-label (read state)

`[Company name] — [event sentence], [timestamp]`

Confirmed. No change. Example: `"Monte — Your email is getting popular — Monte opened it 7 times, 2:32 pm"`

Note: Once the event sentence revisions from §5 (editorial recommendations) are adopted in the data layer, the aria-label will naturally reflect the improved copy — no separate aria work needed.

#### 3.2 Row container aria-label (unread state)

`[Company name] — [event sentence], [timestamp], unread`

Confirmed. No change. `, unread` suffix is still the correct pattern.

#### 3.3 Event icon — decorative, aria-hidden

`alt=""` + `aria-hidden="true"` on the `<img>` element.

Confirmed. The icon now lives exclusively in the left anchor cell. The event sentence on Line 2 describes the event type in words. No icon appears inside Line 2 — there is no icon in Line 2 to annotate. The decorative treatment applies solely to the left anchor `<img>`.

#### 3.4 Unread dot — aria-hidden

`aria-hidden="true"` on the dot `<span>`.

Confirmed. Status is communicated via the `, unread` suffix on the row aria-label. No change.

#### 3.5 Count tag aria-label — CORRECTED

This entry replaces Cycle 1 §3.2 entirely.

**Cycle 1 (wrong):** `{signal.eventCount} opens`

**Cycle 2 (correct):** `{signal.eventCount} ${COUNT_UNIT[signal.iconKey] ?? 'events'}`

The `COUNT_UNIT` map, as defined in the Cycle 2 Design Plan §7:

```js
const COUNT_UNIT = {
  email_opened:       'opens',
  link_shared:        'clicks',
  contact_added:      'additions',
  contact_removed:    'removals',
  contact_changed:    'changes',
  sentiment_positive: 'signals',
  sentiment_negative: 'signals',
};
```

**Unit-by-unit rationale:**

| iconKey | Unit | Rationale |
|---|---|---|
| `email_opened` | `opens` | Standard email client vocabulary — Gmail and Outlook both use "opens" for tracking. Unambiguous to any sales tool user. |
| `link_shared` | `clicks` | What is counted is the number of times the link was clicked — not the number of shares. "Clicks" is the correct unit in every analytics context a sales rep would recognize. |
| `contact_added` | `additions` | A discrete, countable contact operation. Clinical but accurate. "2 additions" is unambiguous and translates without ambiguity. |
| `contact_removed` | `removals` | Parallel form to `additions`. Consistent register across contact event types. |
| `contact_changed` | `changes` | Parallel form. A contact-changed event represents a discrete change operation. |
| `sentiment_positive` | `signals` | The count for sentiment events, if populated, represents sentiment signal occurrences — not opens, clicks, or contact operations. "Signals" is appropriately neutral and is a term Substrata uses in its product vocabulary. |
| `sentiment_negative` | `signals` | Same rationale as `sentiment_positive`. |
| *(any unrecognized key)* | `events` | The `?? 'events'` fallback. Never factually wrong. Slightly imprecise but never misleading. Correct behavior for any iconKey introduced after this map was written. |

**Assembly location:** The aria-label string is assembled at the `SignalRow` level where `signal.iconKey` is in scope, then passed as a prop to the count tag component. The count tag component remains presentational — it has no knowledge of event type. This is a copy responsibility enforced at the component composition layer, not inside the count tag.

---

### 4. Timestamp Copy — Reconfirmed

No changes from Cycle 1 §4. Timestamps are rendered as-is from the data layer. Lowercase `am`/`pm` is correct. No separate aria-label on the timestamp span. Included in the row container aria-label as the final clause.

---

### 5. Event Sentence Copy (Line 2) — Editorial Recommendations Carried Forward

All recommendations from Cycle 1 §5 stand. The structural change (icon removed from Line 2) does not affect the authored text of any event sentence. The sentences are data-driven strings from `liveFeedData.js` and the component renders them as-is. The recommendations below are editorial flags for the content/data layer — not component-level changes.

**Summary of carried-forward recommendations (see Cycle 1 §5 for full rationale):**

| Signal ID | Recommendation | Status |
|---|---|---|
| s1 | Replace `"Your email is getting popular — Monte opened it 7 times"` with `"Monte opened your email"` (count tag carries the number) | Carried forward |
| s2 | Replace `"Skellar opened your email 2 times"` with `"Skellar opened your email"` | Carried forward |
| s3, s10, s11 | Replace `"After a reply from Lisa G., the sentiment turned positive"` with `"Lisa G.'s reply shifted the tone positive"` | Carried forward |
| s6 | Replace `"After a reply from Lisa G., the sentiment turned negative"` with `"Lisa G.'s reply shifted the tone negative"` | Carried forward |
| s4 | Replace `"Lisa G. shared the meeting invitation using the link"` with `"Lisa G. shared the meeting invitation"` | Carried forward |
| s7 | Replace `"Lisa G. generated a sharing link to the meeting analysis"` with `"Lisa G. shared a link to the meeting analysis"` | Carried forward |
| s5 | Replace `"Lisa G. answered in thread. Someone new was looped in"` with `"Lisa G. replied and added a new contact to the thread"` | Carried forward |
| s8 | `"Someone from Skellar was removed from the thread"` — approved with note | Carried forward |
| s9 | Replace `"The point of contact changed"` with `"The main contact at Skellar changed"` | Carried forward |

---

### 6. Subtitle Copy (Line 3) — Reconfirmed

No changes from Cycle 1 §6. `{signal.relatedTo}` rendered verbatim. Line 3 hidden entirely when `relatedTo` is null or empty string — no fallback text.

---

### 7. Missing States Copy — Reconfirmed

No changes from Cycle 1 §7.

| # | State | Copy |
|---|---|---|
| 7.1 | Panel empty state | Heading: `No new signals` / Body: `Check back later or refresh to see account activity.` |
| 7.2 | Loading state (panel level) | `Loading your feed…` |

---

### Flags

**Localization — no new issues in Cycle 2**

The `COUNT_UNIT` map entries (`opens`, `clicks`, `additions`, `removals`, `changes`, `signals`, `events`) are all standard English nouns. They translate cleanly across major European languages. Translators should be briefed that these are always used with a numeric prefix — word order may require adjustment in languages where numerals follow nouns (e.g. some RTL locales). The map itself is keyed on `iconKey` values that are code constants, so localization only requires translating the values, not the keys.

All other localization notes from Cycle 1 stand.

**Accessibility**

The corrected count tag pattern `{signal.eventCount} ${COUNT_UNIT[signal.iconKey] ?? 'events'}` is semantically accurate for all event types in the current seeded data. The `?? 'events'` fallback ensures the label is never empty and never factually wrong for unknown keys. No double-negative constructions anywhere in the copy set.

**Content risk: "sentiment" vocabulary — still flagged**

The Cycle 1 flag stands: "sentiment" appears in 4 of 11 seeded signals. The Cycle 2 editorial recommendations in §5 remove "sentiment" entirely from the visible event sentence copy, replacing it with "tone." The `COUNT_UNIT` map uses `signals` (not "sentiment signals") for sentiment event types — a deliberate choice to keep the unit neutral and avoid surfacing the internal vocabulary in an accessibility label. If Substrata decides "sentiment" is a deliberate brand term users should learn, the `signals` unit can be revisited, but `sentiment` as a count unit (e.g. "2 sentiments") would be grammatically awkward and is not recommended.

**Count tag visible copy — redundancy note carried forward**

Signals s1 and s2 (email opened) currently state the count in both the event sentence ("7 times") and the count tag. The §5 recommendations remove the number from the sentence. If the count tag is ever hidden, the sentence loses quantitative information. Implementers should treat the count tag as always-present when `eventCount !== null` — or restore the number to the sentence as a fallback. This note is unchanged from Cycle 1.

---

## Plan Validation [1.4, Cycle 2]
**Agent:** design-keeper
**Date:** 2026-04-14

### Input

Design Plan [1.2, Cycle 2] and Copy Plan [1.3, Cycle 2] for the SignalRow component, validated against `/Users/Anastasia/Desktop/Substrata/Design/foundations.md` and `substrata-dashboard/src/tokens.js`. Scope: confirm all three issues from Cycle 1 validation are resolved; identify any new violations introduced in Cycle 2.

---

### Cycle 1 Issue Resolution

**1. BLOCKING: `gap: 6px` — RESOLVED**

Design Plan §2.3 eliminates the off-scale value entirely. Line 2 is now text-only with no flex wrapper, so no gap value applies. The spacing summary table (§9) confirms every spacing value in the plan is on-scale: `space[2]` (4px), `space[3]` (8px), `space[5]` (16px). Verified against `tokens.js` — all three keys exist and map to the correct values.

**2. SHOULD-FIX: Icon opacity — RESOLVED**

Design Plan §6 defines `ICON_OPACITY_READ = 0.4` and `ICON_OPACITY_UNREAD = 1.0` as named module-scope constants with an inline comment explaining the semantic rationale (visual weight mapping to `Surface/OnSurfaceDisabled`) and a documented SVG inlining migration path. Pre-ship checklist §11 confirms the pattern.

**3. SHOULD-FIX: Count tag `aria-label` — RESOLVED**

Design Plan §7 defines the full `COUNT_UNIT` map covering all seven active `iconKey` values with a `?? 'events'` fallback. Copy Plan §3.5 explicitly replaces the hardcoded `opens` pattern from Cycle 1. Assembly location (SignalRow level, prop-passed to count tag) is specified. Rationale for each unit is documented in both plans.

---

### Full Audit — Cycle 2 Plans

#### Typography

All font sizes are on the type scale (10px = Label Small, 12px = Body Small, 14px = Label Large). Line heights match foundations (16px, 20px, 24px). `fontFamily: 'Poppins, sans-serif'` declared on component root; individual spans do not redeclare. `fontWeight: 600` for company name is a documented contextual decision — foundations do not prescribe weight per type style, so this is not a violation.

No typography violations.

#### Colors

All background, text, border, and icon-state colors are referenced via `color.*` semantic tokens from `tokens.js`. No raw hex appears in any JSX or style spec in either plan. Verified: `color.surface`, `color.surfaceVariant`, `color.primaryContainer`, `color.onSurface`, `color.onSurfaceVariant`, `color.onSurfaceDisabled`, `color.outline`, `color.success` — all present in `tokens.js` with correct hex values matching foundations.

No color violations.

#### Spacing

All spacing values: `space[2]` = 4px, `space[3]` = 8px, `space[5]` = 16px. All verified in `tokens.js`. No off-scale value anywhere in §9 or any other section.

No spacing violations.

#### Corner Radius

Not applicable. The plan correctly notes no rounded containers in this component.

#### Elevation

Not applicable. Flat row, no box-shadow. Pre-ship checklist §11 explicitly confirms this.

#### Divider

`1px solid color.outline` (`#e3e7ed`) — `1px` is a CSS border thickness, not a spacing scale value. `color.outline` is the correct semantic token. No violation.

#### Icon Opacity

`0.4` and `1.0` are opacity values on a decorative `<img>` element that cannot receive a fill token. No design system rule governs opacity of decorative images. The approach is documented as a pragmatic shorthand with a migration path. No violation.

---

### Findings

No violations found in Design Plan [1.2, Cycle 2] or Copy Plan [1.3, Cycle 2]. All three Cycle 1 issues are fully resolved.

VERDICT: APPROVED

---

## Implementation [2.1, Design Cycle 1]
**Agent:** ui-designer
**Date:** 2026-04-14

**Files modified:**
- `substrata-dashboard/src/components/gmail/SignalRow.jsx`
- `substrata-dashboard/src/data/liveFeedData.js`
- `substrata-dashboard/src/components/gmail/LiveFeedPanel.jsx`

### What was built

`SignalRow.jsx` has been fully rewritten to match the approved Design Plan [1.2, Cycle 2]. The left anchor is now a 24px event-type icon sourced from `EVENT_ICON[signal.iconKey]` with an 8px unread dot at top-right — replacing the 32px `SignalLogo` / `Logo` component that was anchoring on company identity. The content cell has three rows with 4px gaps throughout (`space[2]`): Line 1 is company name (14px / 24px / 600) + count tag + timestamp; Line 2 is the event sentence (12px / 20px / 400, 2-line clamp); Line 3 is the subject preview (10px / 16px / 400), hidden entirely when `relatedTo` is null or empty.

### Notable decisions

**ICON_OPACITY_READ / ICON_OPACITY_UNREAD constants.** Named at module scope with a full inline comment explaining the semantic mapping to `Surface/OnSurfaceDisabled` and the SVG inlining migration path, per the UX Brief and Design Plan §6.

**COUNT_UNIT map.** Defined at module scope. The `aria-label` on the count tag wrapper div is assembled at SignalRow level where `signal.iconKey` is in scope. The Tag component itself remains presentational. The `?? 'events'` fallback ensures the label is never factually wrong for unrecognised keys.

**companyName fallback.** `const companyName = signal.companyName || 'New contact'` — used in both the rendered span and the aria-label assembly so screen readers never hear a leading dash from a null name.

**isLast prop.** Accepts `isLast = false` as default. When `true`, `borderBottom` is set to `'none'`. `LiveFeedPanel.jsx` updated to pass `isLast={isLastGroup && isLastRow}` — last row of the last date group only, not the last row of each intermediate group.

**Line 2 gap eliminated.** The Cycle 1 BLOCKING issue (`gap: 6px` off-scale) is resolved by design: Line 2 is a pure `<span>` with no flex wrapper, so no gap value applies at all.

**Typography corrections.** Company name moved from off-scale 13px to 14px (Label Large). Event sentence line-height corrected from off-scale 18px to 20px (Body Small). Subtitle corrected from off-scale 11px to 10px (Label Small).

**liveFeedData.js event sentences.** All editorial recommendations from Copy Plan [1.3, Cycle 2] applied: s1, s2 (email opened redundancy removed), s3/s10/s11/s6 (sentiment language replaced with "tone"), s4/s7 (link sharing simplified), s5 (contact looped-in formalized), s9 (point of contact clarified with company name). s8 approved as-is.

**SignalLogo.jsx** is no longer imported by SignalRow. It remains in the codebase — no deletion, as it may be used elsewhere or repurposed in a future cycle.

---

## Copy Review [2.2, Design Cycle 1]
**Agent:** ui-copy
**Date:** 2026-04-14

### Input

Review all text in `SignalRow.jsx` and `liveFeedData.js` (as implemented in step 2.1) against the approved Copy Plan [1.3, Cycle 2]. Covers: structural UI strings, accessibility strings, count tag aria-labels, event sentences (Line 2), and subtitle strings (Line 3).

---

### Review

#### 1. Structural UI Strings

**1.1 — `New contact` (company name fallback)**
Implementation: `const companyName = signal.companyName || 'New contact'`
✅ Approved. Exact match to plan §1.1. Title case, two words, no articles, translates safely.

---

#### 2. Accessibility Strings

**2.1 / 2.2 — Row container aria-label**
Implementation:
```
`${companyName} — ${signal.eventType}, ${signal.timestamp}${unreadSuffix}`
```
where `unreadSuffix = isUnread ? ', unread' : ''`

✅ Approved. Pattern matches plan §3.1 / §3.2 exactly. `companyName` uses the resolved fallback string, so screen readers never hear a leading dash when `companyName` is null. The `, unread` suffix on unread rows is the correct convention.

One observation, not a defect: for email-opened events (s1, s2), the company name appears twice in the spoken string — e.g. `"Monte — Monte opened your email, 2:32 pm"`. This is a result of the event sentence including the company name as subject. The plan's own example shows the same doubling and does not flag it. It is not a malformed string — screen readers handle it — but it is mildly redundant. Not flagging as a defect; noting for a future data-layer refinement pass.

**2.3 — Event icon alt and aria-hidden**
Implementation: `alt=""` and `aria-hidden="true"` on the `<img>` element.
✅ Approved. Matches plan §3.3. Icon is decorative; the event sentence already describes the event in words.

**2.4 — Unread dot aria-hidden**
Implementation: `aria-hidden="true"` on the dot `<div>`.
✅ Approved. Matches plan §3.4. Status is communicated via the `, unread` suffix on the row aria-label.

**2.5 — Count tag aria-label**
Implementation:
```js
const COUNT_UNIT = {
  email_opened:       'opens',
  link_shared:        'clicks',
  contact_added:      'additions',
  contact_removed:    'removals',
  contact_changed:    'changes',
  sentiment_positive: 'signals',
  sentiment_negative: 'signals',
}
// ...
const countAriaLabel = signal.eventCount !== null
  ? `${signal.eventCount} ${COUNT_UNIT[signal.iconKey] ?? 'events'}`
  : undefined
```
✅ Approved. Exact match to plan §3.5. All seven iconKeys are present. Units match the approved rationale. `?? 'events'` fallback is in place. Assembly happens at the SignalRow level where `signal.iconKey` is in scope. The count tag component receives the assembled string as a prop and remains presentational.

Note: when `signal.eventCount` is null, `countAriaLabel` is `undefined`, which means no aria-label attribute is rendered on the wrapper div. This is correct — the wrapper div is not rendered at all in that case (the outer conditional `signal.eventCount !== null` gates the entire block).

---

#### 3. Timestamp

**3.1 — Timestamp string**
Implementation: `{signal.timestamp}` rendered directly from data.
✅ Approved. Matches plan §4. Lowercase `am`/`pm` throughout the seeded data (e.g. `'2:32 pm'`, `'1:18 pm'`). No transformation applied by the component. Timestamp is included in the row aria-label as the final clause; no separate aria-label on the timestamp span. All correct.

---

#### 4. Event Sentences (Line 2 — `signal.eventType` in `liveFeedData.js`)

All strings verified against the Cycle 2 editorial recommendations in Copy Plan §5.

| Signal | Implemented string | Verdict |
|---|---|---|
| s1 | `Monte opened your email` | ✅ Approved — redundancy removed per recommendation |
| s2 | `Skellar opened your email` | ✅ Approved — "2 times" removed per recommendation |
| s3 | `Lisa G.'s reply shifted the tone positive` | ✅ Approved — "sentiment turned positive" replaced per recommendation |
| s4 | `Lisa G. shared the meeting invitation` | ✅ Approved — "using the link" removed per recommendation |
| s5 | `Lisa G. replied and added a new contact to the thread` | ✅ Approved — formalized per recommendation |
| s6 | `Lisa G.'s reply shifted the tone negative` | ✅ Approved — parallel form to s3 per recommendation |
| s7 | `Lisa G. shared a link to the meeting analysis` | ✅ Approved — "generated a sharing link" replaced per recommendation |
| s8 | `Someone from Skellar was removed from the thread` | ✅ Approved with note (passive voice acceptable; actor unknown) |
| s9 | `The main contact at Skellar changed` | ✅ Approved — "point of contact" replaced per recommendation |
| s10 | `Lisa G.'s reply shifted the tone positive` | ✅ Approved — matches s3 revision |
| s11 | `Lisa G.'s reply shifted the tone positive` | ✅ Approved — matches s3 revision |

All 11 event sentences are implemented correctly against the approved recommendations.

---

#### 5. Subtitle Strings (Line 3 — `signal.relatedTo`)

The plan approves rendering `relatedTo` verbatim (plan §6.1). Strings are reviewed here for legibility because the plan's rationale ("these are email subject lines and file names — they should not be paraphrased") does not apply uniformly to all values in the data.

| Signal | Implemented string | Verdict |
|---|---|---|
| s1 | `Re: Possible change in point of contract things and solution` | ✅ Approved — email subject line, renders correctly |
| s2 | `Re: Possible change in point of contract things and solution` | ✅ Approved |
| s3 | `Q4 Partnership discussion` | ✅ Approved — short, clear |
| s4 | `Platform_Overview_2025_Final.pdf` | ✅ Approved — filename, renders with ellipsis if truncated |
| s5 | `Re: Possible change in point of contract things and solution` | ✅ Approved |
| s6 | `Re: Pricing discussion` | ✅ Approved |
| s7 | `Product_2025_Meeting_20240109_1200_GMT+3` | ⚠️ Should-Fix — see below |
| s8 | `Product_2025_Meeting_20240109_1200_GMT+3` | ⚠️ Should-Fix — see below |
| s9 | `Product_2025_Meeting_20240109_1200_GMT+3` | ⚠️ Should-Fix — see below |
| s10 | `Re: Possible change in point of contract things and solution` | ✅ Approved |
| s11 | `Re: Possible change in point of contract things and solution` | ✅ Approved |

**⚠️ Should-Fix — s7, s8, s9: `Product_2025_Meeting_20240109_1200_GMT+3`**

This string is a raw meeting-record filename with underscores, a concatenated date (`20240109`), a time (`1200`), and a timezone offset (`GMT+3`). It is not a human-readable subject line or a file a user would recognise from their inbox. Displayed in Line 3 at 10px in a 280px content cell, it truncates to something like `Product_2025_Meeting_20240109_12…`, which communicates nothing useful and looks like a system artifact rather than a contextual reference.

The plan's §6.1 rationale covers genuine email subjects and filenames like `Platform_Overview_2025_Final.pdf` — those are recognisable to the user. A raw meeting-record ID is not.

Recommendation: replace with a human-readable label. Options:
- `Meeting: Product 2025 — Jan 9, 12:00 GMT+3` (formatted from the same data)
- `Product review meeting — Jan 9` (abbreviated for display)
- Or, if this is genuinely a filename that appears in the user's file system and they would recognise it, it is acceptable as-is and no change is needed. Flagging for Anastasia to decide based on what this record represents in the product model.

This is a data-layer decision, not a component change. The component renders correctly — it is the string value in the seeded data that needs attention.

---

#### 6. Line 3 Hidden State (null / empty relatedTo)

No signal in the current seeded data has a null or empty `relatedTo` field. The component conditional `{signal.relatedTo && (...)}` is the correct guard. No copy is needed for the hidden state per plan §6.2. This was not testable from the seeded data but the implementation is structurally correct.

---

### Summary

| # | Item | Status | Action |
|---|---|---|---|
| Structural UI strings (New contact) | Exact match to plan | ✅ Approved | None |
| Row aria-label pattern (read + unread) | Exact match to plan | ✅ Approved | None |
| Event icon alt / aria-hidden | Correct | ✅ Approved | None |
| Unread dot aria-hidden | Correct | ✅ Approved | None |
| Count tag aria-label (COUNT_UNIT map + fallback) | Exact match to plan | ✅ Approved | None |
| Timestamp rendering | Correct | ✅ Approved | None |
| All 11 event sentences | All recommendations applied | ✅ Approved | None |
| relatedTo s1–s6, s10–s11 | Human-readable, renders correctly | ✅ Approved | None |
| relatedTo s7, s8, s9 | Raw meeting-record ID — not human-readable | ⚠️ Should-Fix | Replace with human-readable label in seeded data |

**One should-fix item. No blocking issues.**

---

### Flags

**Localization**
All implemented copy is localization-ready. No idioms, no directional references, no untranslatable constructions. The COUNT_UNIT values (`opens`, `clicks`, `additions`, `removals`, `changes`, `signals`, `events`) are plain nouns — no issues. The `New contact` fallback is article-free and gender-neutral.

**Accessibility**
The aria-label assembly correctly uses the resolved `companyName` (never a null string), the `isUnread` flag is correctly appended as `, unread`, and the count tag aria-label is event-type-aware with a safe fallback. No double negatives, no empty labels, no screen-reader-hostile constructions anywhere in the implementation.

**Content risk: company name doubling in aria-label**
For events where the company name is the subject of the event sentence (s1: "Monte opened your email"), the spoken aria-label will repeat the company name: "Monte — Monte opened your email, 2:32 pm." Not a defect — the plan's own example shows the same pattern — but worth noting for a future data-layer refinement where event sentences could use a pronoun or implicit subject ("Opened your email") when the company anchor already leads the label.

---

## Design Review [2.3, Design Cycle 1]
**Agent:** design-keeper
**Date:** 2026-04-14

### Input

Implementation files reviewed:
- `substrata-dashboard/src/components/gmail/SignalRow.jsx`
- `substrata-dashboard/src/data/liveFeedData.js`
- `substrata-dashboard/src/components/gmail/LiveFeedPanel.jsx`
- `substrata-dashboard/src/tokens.js`

Audited against: `Design/foundations.md`, approved Design Plan [1.2, Cycle 2], and `Design/feedback-library.md`.

---

### Findings

#### BLOCKING

None.

---

#### SHOULD-FIX

**[COLOR] `palette.blue[60]` used for retry link in `ErrorState` (LiveFeedPanel.jsx line 421)** — raw palette value (`#325ce6`, Blue-60) bypasses the semantic layer. The correct token for interactive link text is `color.link` (`#537bff`, `Link/LinkEnabled` — Blue-50). Using a raw palette step is a design system violation even when the contrast passes; the semantic token exists and must be used. → use `color.link`

**[ELEVATION] Custom inline `boxShadow` string on the sticky header (LiveFeedPanel.jsx line 138)** — `'0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)'` duplicates the values from `elevation[1]` but does not reference the token. If the elevation token changes, this string will silently diverge. → use `elevation[1]` from `tokens.js`

**[SKELETON MISMATCH] `SkeletonRow` icon placeholder is 32×32px (LiveFeedPanel.jsx line 475)** — the actual `SignalRow` icon cell is 24×24px. The skeleton does not match the component it represents: it will produce a wider left-column placeholder, misaligning the content skeleton blocks relative to the real layout. → change `width={32} height={32}` to `width={24} height={24}` on the icon `SkeletonBlock` in `SkeletonRow`

---

#### SUGGESTION

**[COLOR] `stroke="#070b12"` hardcoded in FilterChip chevron SVG (LiveFeedPanel.jsx line 305)** — inline SVG `stroke` attribute uses a raw hex that matches `color.onSurface` (`#070b12`, `Surface/OnSurface`). SVG attributes cannot reference JS tokens directly, but the comment should document this mapping so the value is not treated as arbitrary. A code comment `/* color.onSurface */` next to the hex keeps the design intent traceable.

---

### Passed

- **Typography — SignalRow.jsx:** Poppins on component root, not re-declared on child spans. Company name 14px/24px/600 (`Label Large`, `Surface/OnSurface`). Timestamp 10px/16px/400 (`Label Small`, `Surface/OnSurfaceDisabled`). Event sentence 12px/20px/400 (`Body Small`, `Surface/OnSurface`). Subtitle 10px/16px/400 (`Label Small`, `Surface/OnSurfaceVariant`). All sizes are on the type scale. All line heights match foundations. No off-scale values.
- **Colors — SignalRow.jsx:** All backgrounds, text, border, and dot colors reference `color.*` semantic tokens. No raw hex in any inline style. `color.surface`, `color.surfaceVariant`, `color.primaryContainer`, `color.onSurface`, `color.onSurfaceVariant`, `color.onSurfaceDisabled`, `color.outline`, `color.success` — all verified against `tokens.js`.
- **Spacing — SignalRow.jsx:** Row padding `space[5]` (16px), icon-to-content gap `space[3]` (8px), content-line gap `space[2]` (4px), Line 1 internal gap `space[2]` (4px). All on-scale. The Cycle 1 BLOCKING `gap: 6px` is fully eliminated — Line 2 is a pure `<span>` with no flex wrapper.
- **Icon cell structure:** 24px container, `position: relative`, `flex-shrink: 0`. Icon rendered only when `EVENT_ICON[signal.iconKey]` is truthy (guard in place). No broken-image risk.
- **Unread dot:** 8×8px, `border-radius: 50%`, `top: -2`, `right: -2`, `color.success`, 2px solid `color.surface` separation ring, `aria-hidden="true"`, mounted only when `isUnread` is true. Matches spec exactly.
- **Icon opacity constants:** `ICON_OPACITY_READ = 0.4`, `ICON_OPACITY_UNREAD = 1.0` defined at module scope with full semantic rationale comment and SVG inlining migration path. Resolves the Cycle 1 SHOULD-FIX.
- **COUNT_UNIT map:** All seven active `iconKey` values covered. `?? 'events'` fallback present. Assembly at SignalRow level, not inside Tag. Resolves the Cycle 1 SHOULD-FIX.
- **`isLast` wiring — LiveFeedPanel.jsx:** `isLast={isLastGroup && isLastRow}` correctly suppresses the bottom border only on the final row of the final date group. Intermediate group last rows retain their `border-bottom` as the visual group separator. Logic is correct.
- **No Tailwind classes** anywhere in the three implementation files.
- **No arbitrary spacing values** in SignalRow.jsx. `companyName` fallback to `'New contact'` applied in both rendered output and aria-label assembly.
- **FB-001 (horizontal padding consistency):** Header and all content sections use `space[5]` (16px) horizontal padding consistently. No misalignment.
- **FB-003 (icon paths):** All paths in `EVENT_ICON` map use `/icons/library/` prefix. Known space-containing filenames (`account plus-state-filled.svg`, `account minus-state-filled.svg`, `account change.svg`) are present in the map as-is — these must be verified to exist at those exact paths on the filesystem, but the path construction follows the documented pattern from FB-003.
- **FB-004 (DS components):** `Tag` component used for count badges. No custom badge div.
- **Elevation — SignalRow.jsx:** Flat row, no `boxShadow` on the row. Correct.

---

### Summary

`SignalRow.jsx` is clean — zero violations. All approved plan decisions are implemented correctly. The two issues are in `LiveFeedPanel.jsx`: a raw palette color used for the retry link instead of `color.link`, and a custom box-shadow string that should reference `elevation[1]`. A skeleton dimension mismatch (32px placeholder vs. 24px actual icon cell) will cause visual misalignment in the loading state. None of these three items affect the core `SignalRow` component. All three must be corrected before ship.

VERDICT: CHANGES REQUIRED

---

## A11y Review [2.4, Design Cycle 1]
**Agent:** accessibility-edge-reviewer
**Date:** 2026-04-14

---

### Scope

Files reviewed: `SignalRow.jsx`, `LiveFeedPanel.jsx`, `liveFeedData.js`, `tokens.js`.
Standards applied: WCAG 2.1 AA (web, rendered inside a Gmail extension iframe).
Touch target standard: 44×44px minimum (iOS HIG, Android baseline).

---

### Critical Issues

- [ ] **Contrast — Timestamp text fails WCAG AA (WCAG 1.4.3)**
  `onSurfaceDisabled` (`#95a1b6`) on `surface` (`#ffffff`) has a contrast ratio of approximately 2.4:1. The timestamp is rendered at 10px/400 — normal text, which requires 4.5:1 minimum. This fails on all three row backgrounds: `surface` (2.4:1), `primaryContainer` `#fffcf5` (2.4:1), and `surfaceVariant` `#f5f7fa` (2.3:1). The same token is also used for the "Try again" disabled span in `ErrorState`.
  Fix: Change the timestamp color token to `onSurfaceVariant` (`#646f87`), which gives approximately 5.7:1 on white and 5.6:1 on `primaryContainer` — passes AA at all sizes. One token swap in `SignalRow.jsx` line 182: `color: color.onSurfaceVariant`. For the disabled "Try again" span in `ErrorState`, accept the failure or suppress the element entirely when `onRetry` is undefined rather than rendering a visually-disabled string.

- [ ] **Keyboard — SignalRow has no focusable state and no keyboard handler (WCAG 2.1.1)**
  `SignalRow` sets `role="listitem"` but no `tabIndex` and no `onKeyDown`. The row is not reachable by keyboard. A screen reader user navigating with Tab will skip every signal row entirely and can only reach the close button and filter chips. The UX Brief explicitly accepts this as a prototype gap, but it is a WCAG 2.1.1 (Keyboard) failure for any content that is meaningfully navigable.
  Fix: Add `tabIndex={0}` to the row `<div>`. Add a visible focus ring using `box-shadow` (matching the close button pattern already in `LiveFeedPanel.jsx`: `0 0 0 2px ${color.link}`), toggled via `onFocus`/`onBlur` state. At minimum this makes the content keyboard-browsable. A future cycle should add `onKeyDown` for Enter/Space once row click is wired.

- [ ] **Focus management — Panel receives focus on mount but focus is not trapped (WCAG 2.1.2)**
  `LiveFeedPanel` calls `panelRef.current?.focus()` on mount, which correctly moves focus into the panel. However, there is no focus trap. Tab from the last focusable element (currently the second `FilterChip`) sends focus into the underlying Gmail DOM, breaking the modal contract declared by `aria-modal="true"`. `aria-modal="true"` signals to screen readers that content outside the dialog is inert, but without a real trap or `inert` on the background, keyboard users can still Tab out.
  Fix: Implement a focus trap within the panel. The minimum implementation: intercept Tab and Shift+Tab on the panel's keydown handler, find all focusable children (`button, [tabindex="0"]`), and cycle focus between first and last. The existing Escape-key handler is already in the panel's `useEffect` — the focus trap logic can live alongside it in the same effect.

- [ ] **Semantics — FilterChip uses `role="button"` on a `<div>` with `aria-disabled="true"` but gives no accessible feedback when activated (WCAG 4.1.2)**
  The chip has `tabIndex={0}` and `role="button"`, so it is keyboard-focusable and announced as a button. The `onKeyDown` handler catches Enter/Space and calls `e.preventDefault()` + `e.stopPropagation()`, which blocks default behavior. However, `aria-disabled="true"` does not prevent the element from receiving focus and a user who activates it gets silence — no feedback is given. This fails 4.1.2 because the name/role/value contract is broken: it presents as a button but produces no accessible outcome.
  Fix: Either (a) remove `tabIndex={0}` and `role="button"` entirely since the chip does nothing in this scope — replace with a plain `<div>` with no role and `aria-hidden="true"` — or (b) add a `role="status"` live region announcement ("Filtering is coming soon") when the chip is activated via keyboard so the user receives explicit feedback. Option (a) is simpler and more honest for the current scope.

---

### Moderate Issues

- [ ] **Screen reader — Count tag `<div>` wrapper has an `aria-label` but no `role` (WCAG 4.1.2)**
  In `SignalRow.jsx` lines 156–169, the count tag is wrapped in a `<div aria-label={countAriaLabel}>`. A plain `<div>` has no implicit ARIA role, so the `aria-label` has no effect — screen readers will not announce it because there is no role to attach the label to.
  Fix: Add `role="img"` to the wrapper `<div>`, treating the badge as a labeled graphic: `<div role="img" aria-label={countAriaLabel} style={{ flexShrink: 0 }}>`. This is a one-attribute addition.

- [ ] **Screen reader — `role="list"` scroll container has `tabIndex={0}`, creating a redundant focus stop (WCAG 4.1.2)**
  `LiveFeedPanel.jsx` line 207: the scrollable `<div>` has `role="list"` and `tabIndex={0}`. The `tabIndex={0}` makes the list container itself focusable, which creates a redundant stop that has no semantic meaning for screen reader users. VoiceOver and NVDA will announce it as a focusable list, then also announce each listitem separately.
  Fix: Remove `tabIndex={0}` from the scroll container. Keyboard-scrollable regions do not require focus on the container when the content inside is keyboard-accessible via row `tabIndex={0}` (once that is added per the Critical issue above).

- [ ] **Touch target — Close button is 28×28px, below 44×44px minimum**
  `LiveFeedPanel.jsx` line 168: `width: 28, height: 28`. This is 16px short of the 44×44px iOS/Web minimum.
  Fix: Keep the visual icon at 28px but expand the tap target by adding `padding: 8px` to the button (brings the total to 44×44px) and setting `boxSizing: 'content-box'` so the padding is additive. Apply a compensating `margin: -8px` if needed to avoid layout shift.

- [ ] **Touch target — FilterChip height is 24px**
  `LiveFeedPanel.jsx` line 285: `height: 24`. Even as a non-interactive element now, if it becomes interactive in a future cycle without a height correction it will be below every platform touch target threshold.
  Fix: Increase to `height: 32` for the current decorative state. When interactivity is wired, expand further to 44px minimum, compensating with negative margin if needed for density.

- [ ] **Missing focus ring — `ErrorState` retry link has no visible focus indicator (WCAG 2.4.7)**
  The `<a href="#">` retry link in `ErrorState` (`LiveFeedPanel.jsx` line 413) has `textDecoration: 'none'` and no explicit focus style. If the browser's default `outline` on `<a>` elements is suppressed by a host-page stylesheet (common in Gmail), the retry link has no visible focus indicator.
  Fix: Add `onFocus` / `onBlur` handlers that apply `boxShadow: '0 0 0 2px ' + color.link`, mirroring the pattern already used on the close button at lines 183–185.

---

### Minor Issues

- [ ] **Semantics — Date group headers use `<h3>` without a preceding `<h1>` or `<h2>` in the heading tree**
  `LiveFeedPanel.jsx` lines 222–236: "Today" and "Yesterday" are `<h3>`. The panel title "Live Feed" is a `<span>`, not a heading element, so the heading hierarchy jumps from nothing to level 3.
  Fix: Either (a) change the date headers to `<h2>` to create a valid hierarchy, or (b) change them to a non-heading element (`<div>` with `role="none"`) and rely on the `role="list"` / `role="listitem"` structure for navigation — which is more appropriate for a feed anyway. Option (b) is preferred.

- [ ] **Icon paths contain literal spaces which can fail in strict URL-handling environments**
  `liveFeedData.js` lines 163–164: `'/icons/library/account plus-state-filled.svg'` and `'/icons/library/account minus-state-filled.svg'` contain unencoded spaces. This works in most browser `<img src>` contexts but can break when paths are passed through URL parsers or CSP headers.
  Fix: Rename the files on disk to use hyphens (`account-plus-state-filled.svg`, `account-minus-state-filled.svg`) and update the `EVENT_ICON` map to match. Also affects `account change.svg` at line 165.

- [ ] **Reduced motion — Skeleton gradient persists when `prefers-reduced-motion: reduce` is active**
  `LiveFeedPanel.jsx` lines 13–23: the animation is correctly suppressed, but the shimmer-style `linear-gradient` background remains on skeleton blocks in reduced-motion mode, which can still suggest movement to motion-sensitive users.
  Fix: Add a `@media (prefers-reduced-motion: reduce)` rule inside `SHIMMER_STYLE` that overrides the gradient to a flat `background: #f5f7fa` for `.substrata-shimmer-block`.

- [ ] **Panel dialog has no `aria-describedby` for state context on focus entry**
  `LiveFeedPanel.jsx` line 104: `aria-labelledby="live-feed-title"` labels the dialog as "Live Feed" in all states. When focus enters an error or empty panel, the screen reader announces "Live Feed" dialog only — the user must navigate to discover the error/empty content.
  Fix: Add a visually-hidden `<span id="live-feed-desc">` that renders the current state string ("Couldn't load signals", "No signals yet", or nothing in the populated state) and reference it with `aria-describedby="live-feed-desc"` on the panel `<div>`.

- [ ] **`relatedTo` is not included in the row `aria-label`, creating an incomplete spoken summary**
  The row aria-label format is `"[Company] — [event], [timestamp][, unread]"`. The subject line (`relatedTo`) is a key contextual detail — for example, "Monte opened your email, 2:32 pm, unread" is less informative than "Monte opened your email, re: Re: Possible change in point of contract things and solution, 2:32 pm, unread." Screen reader users get no subject context at all.
  Fix: Append `, re: ${signal.relatedTo}` to the aria-label string when `relatedTo` is present, inserted between the event type and the timestamp: `` `${companyName} — ${signal.eventType}${signal.relatedTo ? `, re: ${signal.relatedTo}` : ''}, ${signal.timestamp}${unreadSuffix}` ``.

---

### Edge Cases to Handle

- [ ] **Whitespace-only `relatedTo` string bypasses the null guard**
  `SignalRow.jsx` line 205: `{signal.relatedTo && (...)}`. An empty string is falsy and correctly hidden, but a whitespace-only string (e.g. `"   "`) is truthy and would render Line 3 as a blank element.
  Suggested handling: Change the guard to `{signal.relatedTo?.trim() && (...)}`.

- [ ] **`signal.eventType` null renders a blank Line 2 and a malformed aria-label**
  No null guard on `signal.eventType`. A null value would produce `"Monte — , 2:32 pm"` spoken by screen readers.
  Suggested handling: Add a fallback: `const eventType = signal.eventType || 'Signal received'` and use it in both the rendered span and the aria-label assembly.

- [ ] **`signal.timestamp` null renders the literal string "null" in the aria-label**
  The aria-label assembles `signal.timestamp` directly. If null, the spoken output is `"Monte — Monte opened your email, null"`.
  Suggested handling: Make the timestamp clause conditional in the aria-label: `` `${companyName} — ${signal.eventType}${signal.timestamp ? `, ${signal.timestamp}` : ''}${unreadSuffix}` ``.

- [ ] **`allRead` flip produces no screen reader notification that read state changed**
  When `allRead` becomes `true`, the `, unread` suffix disappears from every row's aria-label simultaneously but no live region announces the state change. A screen reader user receives no notification.
  Suggested handling: When `allRead` transitions to `true`, update a `role="status"` live region inside the panel with "All signals marked as read". A single visually-hidden `<div role="status" aria-live="polite">` updated on the transition is sufficient.

- [ ] **`ErrorState` "Try again" span is non-interactive but looks like a call to action**
  When `onRetry` is undefined, "Try again" renders as a styled `<span>` that suggests an action but does nothing. Clicking or tapping it produces no feedback.
  Suggested handling: Hide the element entirely when `onRetry` is undefined. The body copy ("Check your connection and try again") already provides the instruction without requiring the static label.

- [ ] **No signal count growth limit — panel could become unusable at scale**
  The panel renders all signals without pagination or virtualization. At 11 rows the scroll is functional. At 50+ rows in a floating panel over Gmail it becomes unusable.
  Suggested handling: Add a soft cap at the data layer (e.g. most recent 20 signals) or a "Show older signals" expansion pattern at the panel level. Not required for the current seeded prototype — flag for production.

---

### Summary

The implementation has correct structural accessibility foundations: the dialog pattern (`role="dialog"`, `aria-modal`, `aria-labelledby`, Escape key), the decorative icon treatment (`alt=""`, `aria-hidden`), the event-type-aware count tag aria-label, and the unread suffix on the row label are all built correctly. Three issues need fixes before any accessibility review passes: the timestamp color fails WCAG AA contrast by a wide margin (2.4:1 vs 4.5:1 required), signal rows are not keyboard-focusable at all, and the dialog has no focus trap. These are targeted fixes — the timestamp requires one token swap, the focusable row requires `tabIndex={0}` plus a focus ring, and the focus trap is a standard utility pattern. The moderate and minor issues are low-effort improvements that meaningfully raise the assistive technology experience.

---

## Implementation [2.1, Design Cycle 2]
**Agent:** ui-designer
**Date:** 2026-04-14

**Files modified:**
- `substrata-dashboard/src/components/gmail/SignalRow.jsx`
- `substrata-dashboard/src/components/gmail/LiveFeedPanel.jsx`
- `substrata-dashboard/src/data/liveFeedData.js`

**Fixes applied:**

1. **[DESIGN SHOULD-FIX] `palette.blue[60]` → `color.link` on ErrorState retry link (`LiveFeedPanel.jsx` line ~441)**
   Replaced `palette.blue[60]` (raw palette step `#325ce6`, Blue-60) with `color.link` (`#537bff`, `Link/LinkEnabled` — Blue-50). The semantic token exists and must be used; bypassing it with a raw palette value violates the design system even when the contrast passes. Comment updated to identify the token.

2. **[DESIGN SHOULD-FIX] Custom `boxShadow` string on sticky header → `elevation[1]` token (`LiveFeedPanel.jsx` line ~166)**
   Removed the custom inline string `'0px 2px 2px rgba(100,111,135,0.10), 0px 1px 3px rgba(100,111,135,0.16)'` and replaced with `elevation[1]` from `tokens.js`. The string was a copy of the elevation token values but did not reference the token — if `elevation[1]` changes, the header shadow would silently diverge.

3. **[DESIGN SHOULD-FIX] SkeletonRow icon placeholder 32×32px → 24×24px (`LiveFeedPanel.jsx` line ~495)**
   Changed `<SkeletonBlock width={32} height={32} />` to `<SkeletonBlock width={24} height={24} />`. The actual `SignalRow` left anchor icon cell is 24×24px. The 32px placeholder was producing a wider left-column shimmer block, misaligning the content skeleton blocks relative to the real layout. Comment updated to match.

4. **[CRITICAL A11Y] Timestamp color `onSurfaceDisabled` → `onSurfaceVariant` (`SignalRow.jsx` line ~179)**
   Swapped `color.onSurfaceDisabled` (`#95a1b6`, 2.4:1 contrast on white — fails WCAG AA) to `color.onSurfaceVariant` (`#646f87`, ~5.7:1 contrast on white — passes WCAG AA). The timestamp is rendered at 10px/400, which requires the full 4.5:1 AA threshold. A comment was added to the inline style documenting the contrast rationale. The Design Plan [1.2, Cycle 2] §3 had specified `onSurfaceDisabled` for the timestamp — this fix overrides that decision on accessibility grounds.

5. **[CRITICAL A11Y] SignalRow rows not keyboard-focusable — added `tabIndex={0}` and focus ring (`SignalRow.jsx`)**
   Added `tabIndex={0}` to the row `<div>`. Added `const [focused, setFocused] = useState(false)` state, wired to `onFocus`/`onBlur` handlers on the row. When focused, `boxShadow: '0 0 0 2px ' + color.link` is applied — matching the close button pattern already in `LiveFeedPanel.jsx`. `outline: '2px solid transparent'` preserves high-contrast mode visibility. The row was previously unreachable by keyboard despite having `role="listitem"`.

6. **[CRITICAL A11Y] No focus trap in dialog — added Tab/Shift+Tab cycle in `useEffect` keydown handler (`LiveFeedPanel.jsx`)**
   Extended the existing `handleKeyDown` function inside the `useEffect` to intercept `Tab` and `Shift+Tab`. When `Tab` is pressed on the last focusable child (`button, [tabindex="0"]`), focus cycles to the first. When `Shift+Tab` is pressed on the first, focus cycles to the last. Focusable children are queried from `panelRef.current` at keydown time, filtered to exclude disabled and hidden elements, so the trap adapts to dynamic state (loading/error/populated). The panel declares `aria-modal="true"` which requires a real focus trap to honour the modal contract.

7. **[CRITICAL A11Y] FilterChip `role="button"` with `aria-disabled` → non-interactive `aria-hidden` div (`LiveFeedPanel.jsx`)**
   Removed `role="button"`, `aria-disabled="true"`, `aria-label`, `title`, `tabIndex={0}`, and `onKeyDown` from `FilterChip`. Replaced with `aria-hidden="true"` on the outer `<div>`. The chip does nothing in current scope — presenting it as a button with no accessible feedback when activated breaks the ARIA name/role/value contract (WCAG 4.1.2). Hiding it from the accessibility tree is the most honest treatment for a visual-only placeholder. Also removed the now-unnecessary `outline: '2px solid transparent'` from the chip style.

8. **[COPY SHOULD-FIX] `relatedTo` for s7/s8/s9 raw meeting ID → human-readable label (`liveFeedData.js`)**
   Replaced `'Product_2025_Meeting_20240109_1200_GMT+3'` (all three occurrences, signals s7, s8, s9) with `'Meeting: Product 2025 — Jan 9, 12:00 GMT+3'`. The raw meeting-record ID with underscores, concatenated date, and timezone offset is not a recognisable subject line to a sales rep. The formatted label uses the same data expressed in plain English. Used `replace_all: true` to update all three identical strings in a single edit.

---

### Open Questions

None. All 8 items from the fix brief are addressed. The fixes are targeted — no new values, no new raw hex, no Tailwind classes introduced.

---

## Copy Review [2.2, Design Cycle 2]
**Agent:** ui-copy
**Date:** 2026-04-15

### Input

Review all text in `SignalRow.jsx` and `liveFeedData.js` as implemented by step [2.1, Design Cycle 2] against the approved Copy Plan [1.3, Cycle 2]. Specific checks requested:

- `relatedTo` for s7/s8/s9 is now `Meeting: Product 2025 — Jan 9, 12:00 GMT+3`
- All event sentences match the Cycle 2 approved copy
- aria-label patterns are correct including `, unread` suffix and `COUNT_UNIT` map
- "New contact" fallback is present

---

### Review

#### 1. Structural UI String — "New contact" fallback

**Implementation (`SignalRow.jsx` line 48):**
```js
const companyName = signal.companyName || 'New contact'
```

✅ Approved. Exact match to Copy Plan §1.1. Title case, two words, no articles, no gender. Used in both the rendered company name span and the aria-label assembly — screen readers will never hear a leading dash from a null `companyName`. The comment on the line ("Company name fallback per spec: 'New contact'") correctly documents intent.

---

#### 2. Accessibility Strings

**2.1 — Row aria-label, read state**

Implementation (`SignalRow.jsx` lines 51–52):
```js
const unreadSuffix = isUnread ? ', unread' : ''
const ariaLabel = `${companyName} — ${signal.eventType}, ${signal.timestamp}${unreadSuffix}`
```

✅ Approved. Pattern matches Copy Plan §3.1 exactly: `[Company name] — [event sentence], [timestamp]`. Uses the resolved `companyName` variable (never raw `signal.companyName`) so the "New contact" fallback propagates correctly into the spoken label.

**2.2 — Row aria-label, unread state (`, unread` suffix)**

Same assembly as 2.1 — the suffix is `', unread'` when `isUnread` is true, empty string when false.

✅ Approved. `, unread` suffix is present and correctly formed. Lowercase, comma-space prefix creates a natural spoken pause. Matches Copy Plan §3.2 exactly.

**2.3 — Event icon decorative treatment**

Implementation (`SignalRow.jsx` lines 95–103):
```jsx
<img
  src={EVENT_ICON[signal.iconKey]}
  alt=""
  aria-hidden="true"
  ...
/>
```

✅ Approved. `alt=""` and `aria-hidden="true"` are both present. Matches Copy Plan §3.3. The icon is purely decorative; the event sentence on Line 2 describes the event in words.

**2.4 — Unread dot aria-hidden**

Implementation (`SignalRow.jsx` line 109):
```jsx
<div aria-hidden="true" ...>
```

✅ Approved. Matches Copy Plan §3.4. Unread status is communicated via the `, unread` suffix on the row aria-label — the dot annotation would duplicate that information.

**2.5 — Count tag aria-label, COUNT_UNIT map**

Implementation (`SignalRow.jsx` lines 26–34 and 55–57):
```js
const COUNT_UNIT = {
  email_opened:       'opens',
  link_shared:        'clicks',
  contact_added:      'additions',
  contact_removed:    'removals',
  contact_changed:    'changes',
  sentiment_positive: 'signals',
  sentiment_negative: 'signals',
}

const countAriaLabel = signal.eventCount !== null
  ? `${signal.eventCount} ${COUNT_UNIT[signal.iconKey] ?? 'events'}`
  : undefined
```

✅ Approved. The `COUNT_UNIT` map is present at module scope and matches the Copy Plan §3.5 definition exactly — all seven `iconKey` values are covered with the correct units. The `?? 'events'` fallback is in place. `countAriaLabel` is `undefined` (not an empty string) when `eventCount` is null, which is correct — the wrapper div that carries the aria-label is not rendered at all in that case.

One notation difference from the plan: the plan's map uses two-space alignment between key and value (`'opens'`), the implementation uses a consistent tab/space pad. This is cosmetic only — the string values are identical.

---

#### 3. Event Sentences (Line 2 — `signal.eventType` in `liveFeedData.js`)

All 11 strings verified against Copy Plan §5 editorial recommendations.

| Signal | Implemented string | Verdict |
|---|---|---|
| s1 | `Monte opened your email` | ✅ Approved — "getting popular" and redundant count removed |
| s2 | `Skellar opened your email` | ✅ Approved — "2 times" removed |
| s3 | `Lisa G.'s reply shifted the tone positive` | ✅ Approved — "sentiment turned positive" replaced |
| s4 | `Lisa G. shared the meeting invitation` | ✅ Approved — "using the link" removed |
| s5 | `Lisa G. replied and added a new contact to the thread` | ✅ Approved — formalized per recommendation |
| s6 | `Lisa G.'s reply shifted the tone negative` | ✅ Approved — parallel form to s3 |
| s7 | `Lisa G. shared a link to the meeting analysis` | ✅ Approved — "generated a sharing link" replaced |
| s8 | `Someone from Skellar was removed from the thread` | ✅ Approved with note (passive voice acceptable; actor unknown) |
| s9 | `The main contact at Skellar changed` | ✅ Approved — "point of contact" replaced |
| s10 | `Lisa G.'s reply shifted the tone positive` | ✅ Approved — matches s3 revision |
| s11 | `Lisa G.'s reply shifted the tone positive` | ✅ Approved — matches s3 revision |

All 11 event sentences match the Cycle 2 approved recommendations precisely.

---

#### 4. Subtitle Strings (Line 3 — `signal.relatedTo`)

The specific check requested: s7/s8/s9 must now read `Meeting: Product 2025 — Jan 9, 12:00 GMT+3`.

| Signal | Implemented string | Verdict |
|---|---|---|
| s1 | `Re: Possible change in point of contract things and solution` | ✅ Approved |
| s2 | `Re: Possible change in point of contract things and solution` | ✅ Approved |
| s3 | `Q4 Partnership discussion` | ✅ Approved |
| s4 | `Platform_Overview_2025_Final.pdf` | ✅ Approved |
| s5 | `Re: Possible change in point of contract things and solution` | ✅ Approved |
| s6 | `Re: Pricing discussion` | ✅ Approved |
| s7 | `Meeting: Product 2025 — Jan 9, 12:00 GMT+3` | ✅ Approved — raw meeting ID replaced per Cycle 1 should-fix |
| s8 | `Meeting: Product 2025 — Jan 9, 12:00 GMT+3` | ✅ Approved — same fix, consistent across all three |
| s9 | `Meeting: Product 2025 — Jan 9, 12:00 GMT+3` | ✅ Approved — same fix, consistent across all three |
| s10 | `Re: Possible change in point of contract things and solution` | ✅ Approved |
| s11 | `Re: Possible change in point of contract things and solution` | ✅ Approved |

The s7/s8/s9 fix is correct. `Meeting: Product 2025 — Jan 9, 12:00 GMT+3` is human-readable, uses plain date and time formatting, and includes the timezone offset which the seeded data originally encoded. The em dash (—) is used consistently with the rest of the product's subtitle vocabulary. The string is 42 characters — it will truncate cleanly in the 10px single-line ellipsis container with no awkward mid-word break.

One small note on the em dash: the string uses a true em dash (U+2014), not a double-hyphen. This is correct typographically and matches the dash used elsewhere in the copy set. Translators should be briefed to preserve the formatted date pattern rather than transliterating it — the date format (`Jan 9, 12:00 GMT+3`) is English-locale specific and may need region-appropriate formatting in localised builds.

---

#### 5. Timestamp Rendering

Implementation (`SignalRow.jsx` line 191): `{signal.timestamp}` rendered directly from data.

✅ Approved. Lowercase `am`/`pm` throughout seeded data. No transformation applied. Timestamp is included as the final clause of the row aria-label. No separate aria-label on the timestamp span. All correct per Copy Plan §4.

---

#### 6. Line 3 Hidden State Guard

Implementation (`SignalRow.jsx` line 212): `{signal.relatedTo && (...)}`

✅ Approved. Line 3 is hidden entirely when `relatedTo` is null or empty string. No fallback text is rendered — per Copy Plan §6.2, an empty Line 3 is preferable to a placeholder like "No subject." The null guard is structurally correct.

Note carried forward from the A11y Review [2.4, Cycle 1]: a whitespace-only `relatedTo` string would bypass this guard and render a blank line. The fix (`signal.relatedTo?.trim()`) was flagged by the accessibility reviewer as an edge case — it is not a copy issue but a guard robustness issue. Out of scope for this copy review.

---

### Summary

| Item | Status | Action |
|---|---|---|
| "New contact" fallback — present and used in aria-label | ✅ Approved | None |
| Row aria-label pattern — `[Company] — [event], [timestamp]` | ✅ Approved | None |
| `, unread` suffix — present and lowercase | ✅ Approved | None |
| Event icon `alt=""` + `aria-hidden="true"` | ✅ Approved | None |
| Unread dot `aria-hidden="true"` | ✅ Approved | None |
| COUNT_UNIT map — all 7 keys present, units match plan | ✅ Approved | None |
| `?? 'events'` fallback — present | ✅ Approved | None |
| All 11 event sentences — match Cycle 2 recommendations exactly | ✅ Approved | None |
| s7/s8/s9 relatedTo — `Meeting: Product 2025 — Jan 9, 12:00 GMT+3` | ✅ Approved | None |
| All other relatedTo strings | ✅ Approved | None |
| Timestamp rendering | ✅ Approved | None |
| Line 3 null guard | ✅ Approved | None |

**No blocking issues. No should-fix items. All Cycle 2 copy is implemented correctly.**

---

### Flags

**Localization**
All copy is localization-ready. No idioms, no directional spatial references, no untranslatable constructions. The `COUNT_UNIT` values are plain English nouns that translate without ambiguity — translators should be briefed that these always appear with a numeric prefix, and word order may require adjustment in languages where numerals follow nouns. The `Meeting: Product 2025 — Jan 9, 12:00 GMT+3` string in s7/s8/s9 uses an English-locale date format; localised builds should render dates through a locale-aware formatter rather than as a hardcoded string.

**Accessibility**
The aria-label assembly uses the resolved `companyName` variable throughout — null names will never produce a leading dash in the spoken label. The `, unread` suffix is correctly formed and appended. The COUNT_UNIT map is event-type-aware with a safe `?? 'events'` fallback. No double negatives, no empty labels, no screen-reader-hostile constructions anywhere in the copy set. The one outstanding accessibility copy gap — `relatedTo` not included in the row aria-label — was raised in the A11y Review [2.4, Cycle 1] and remains out of scope for this review cycle.

**Observation — company name doubling in aria-label (carried forward)**
For s1 and s2 (email-opened events), the spoken aria-label repeats the company name: e.g. `"Monte — Monte opened your email, 2:32 pm"`. This is not a defect — the plan's own example shows the same pattern — but it is mildly redundant. No action required in this cycle. Noted for a future data-layer refinement where event sentences for email-opened events could omit the explicit company name subject since the label already opens with the company anchor.

---

## Design Review [2.3, Design Cycle 2]
**Agent:** design-keeper
**Date:** 2026-04-14

### Input

Implementation files reviewed:
- `substrata-dashboard/src/components/gmail/SignalRow.jsx`
- `substrata-dashboard/src/components/gmail/LiveFeedPanel.jsx`
- `substrata-dashboard/src/tokens.js`

Audited against: `/Users/Anastasia/Desktop/Substrata/Design/foundations.md`, `/Users/Anastasia/Desktop/Substrata/Design/feedback-library.md`, and the approved Design Plan [1.2, Cycle 2].

---

### Cycle 1 SHOULD-FIX Resolution

**1. `palette.blue[60]` → `color.link` on retry link — RESOLVED**
`LiveFeedPanel.jsx` line 441 uses `color.link` with a comment identifying the token. No raw palette reference in any style value.

**2. Custom `boxShadow` string on sticky header → `elevation[1]` — RESOLVED**
`LiveFeedPanel.jsx` line 166 uses `elevation[1]` from `tokens.js`. The custom string is gone.

**3. SkeletonRow icon placeholder 32×32 → 24×24 — RESOLVED**
`LiveFeedPanel.jsx` line 495: `<SkeletonBlock width={24} height={24} />`. Matches the actual `SignalRow` icon cell exactly.

---

### Full Fresh Audit — Cycle 2 Implementation

#### Violations

**[TYPOGRAPHY] SHOULD-FIX — `fontSize: 18` on close button (LiveFeedPanel.jsx line 206)**
18px is not on the type scale. The foundations type scale steps are: 10, 12, 14, 16, 24, 32, 40, 48, 56, 64, 72. No token or style maps to 18px. The `×` glyph used as the close icon is a text character whose rendered size must be on-scale. → use `fontSize: 16` (`Title Bold Medium` / `Title Medium` scale) or replace the glyph with an SVG icon from `/icons/library/` at 16px.

**[TYPOGRAPHY] SHOULD-FIX — `lineHeight: 1` on close button (LiveFeedPanel.jsx line 207)**
Unitless `1` is not a foundations-defined line-height value. All foundations line heights are explicit pixel values (16px, 20px, 24px, 28px, 36px, etc.). A unitless multiplier is not in the system and creates an implicit dependency on the element's computed font size. → use `lineHeight: '24px'` (matching 16px font-size at the `Label Large` / `Title Bold Small` line-height) or `lineHeight: '20px'` if `fontSize: 16` is selected.

**[COLOR] SHOULD-FIX — `palette` imported but unused (LiveFeedPanel.jsx line 7)**
After the Cycle 1 fix replacing `palette.blue[60]` with `color.link`, the `palette` named import has no remaining usage in the file. A live import of the raw palette namespace is a design system violation risk: it signals to future editors that direct palette access is an approved pattern in this file, which it is not. The import must be removed to enforce the semantic-token-only constraint. → remove `palette` from the import destructure on line 7.

---

#### Passed

- **SignalRow.jsx — typography:** All font sizes on scale (10px Label Small, 12px Body Small, 14px Label Large). All line heights match foundations (16px, 20px, 24px). Poppins declared on component root only. `fontWeight: 600` on company name is a documented design decision (not a foundations violation). No off-scale values anywhere.
- **SignalRow.jsx — colors:** All backgrounds, text, border, icon-state, and dot colors reference `color.*` semantic tokens. `color.onSurfaceVariant` now used for timestamp (A11y fix from Cycle 2 — passes WCAG AA at ~5.7:1). No raw hex in any inline style.
- **SignalRow.jsx — spacing:** `space[2]` (4px), `space[3]` (8px), `space[5]` (16px) throughout. All on-scale. The Cycle 1 BLOCKING `gap: 6px` is eliminated.
- **SignalRow.jsx — elevation:** Flat row, no `boxShadow`. Correct.
- **SignalRow.jsx — focus ring:** `boxShadow: '0 0 0 2px ' + color.link` toggled via `focused` state, using the same pattern as the close button. `outline: '2px solid transparent'` preserves high-contrast mode visibility.
- **SignalRow.jsx — icon opacity constants:** `ICON_OPACITY_READ = 0.4` and `ICON_OPACITY_UNREAD = 1.0` at module scope with full semantic rationale comment and SVG migration path. Pattern is documented and not arbitrary.
- **SignalRow.jsx — COUNT_UNIT map:** All seven active `iconKey` values present. `?? 'events'` fallback in place. Assembly at SignalRow level; Tag component remains presentational.
- **SignalRow.jsx — `isLast` wiring:** `borderBottom: isLast ? 'none' : \`1px solid ${color.outline}\`` correct. Suppressed only on the final row of the final date group.
- **LiveFeedPanel.jsx — panel shadow:** `elevation[3]` on the panel container (line 143). Correct for a modal-weight floating panel.
- **LiveFeedPanel.jsx — header shadow:** `elevation[1]` on the sticky header (line 166). Cycle 1 fix confirmed.
- **LiveFeedPanel.jsx — retry link:** `color.link` on the retry `<a>` element (line 441). Cycle 1 fix confirmed.
- **LiveFeedPanel.jsx — skeleton icon:** `width={24} height={24}` on `SkeletonRow` icon placeholder (line 495). Cycle 1 fix confirmed.
- **LiveFeedPanel.jsx — spacing:** All spacing values use `space[n]` tokens. No off-scale values found.
- **LiveFeedPanel.jsx — corner radius:** `radius.sm` (8px) on panel and FilterChip, `radius.xs` (4px) on close button and skeleton blocks. All in the radius set.
- **LiveFeedPanel.jsx — FilterChip chevron SVG:** `stroke="#070b12"` raw hex carries forward from Cycle 1 SUGGESTION — unchanged. A `/* color.onSurface */` comment is still absent. This was a SUGGESTION in Cycle 1 and remains one here; not escalated.
- **FB-001 (horizontal padding consistency):** Header uses `space[4]`/`space[5]` (12px/16px). Date group headers and signal rows use `space[5]` (16px) for horizontal padding. Consistent within each section.
- **FB-004 (DS components):** `Tag` used for count badges. No custom badge divs.
- **No Tailwind classes** in either file.

---

### Summary

Three violations remain in `LiveFeedPanel.jsx`. Two are typography: the close button uses `fontSize: 18` (off the type scale — nearest valid values are 16px or 24px) and `lineHeight: 1` (unitless, not a foundations-defined line-height). The third is a dead `palette` import that carries no style values but is a structural risk: it advertises raw palette access as an accepted pattern in this file after the semantic fix. `SignalRow.jsx` is clean with zero violations.

VERDICT: CHANGES REQUIRED

---

## A11y Review [2.4, Design Cycle 2]
**Agent:** accessibility-edge-reviewer
**Date:** 2026-04-15

---

### Scope

Files reviewed: `SignalRow.jsx`, `LiveFeedPanel.jsx`.
Standards applied: WCAG 2.1 AA. Touch target standard: 44x44pt minimum.
This is a fix-cycle review: first verifies all 4 Cycle 1 Critical issues, then performs a full fresh audit.

---

### Cycle 1 Critical Issues — Verification

- [x] **RESOLVED — Timestamp contrast** (`onSurfaceDisabled` to `onSurfaceVariant`)
  `SignalRow.jsx` line 185 now reads `color: color.onSurfaceVariant` (`#646f87`, ~5.7:1 on white). The `relatedTo` Line 3 span at line 218 also correctly uses `onSurfaceVariant`. Both pass WCAG 1.4.3 on all three row backgrounds.

- [x] **RESOLVED — SignalRow keyboard focus** (`tabIndex={0}` + focus ring)
  `tabIndex={0}` is present on the row div (line 63). `onFocus`/`onBlur` toggle the `focused` state (lines 66-67). The focus ring is applied via `boxShadow: focused ? '0 0 0 2px ${color.link}' : 'none'` (line 79). Pattern matches the close button implementation. Functionally correct.

- [x] **RESOLVED — Focus trap in dialog**
  `LiveFeedPanel.jsx` lines 73-96 implement a full Tab/Shift+Tab trap. The handler queries `button, [tabindex="0"]`, filters disabled and hidden elements, and cycles between first and last. Escape-key close is preserved in the same effect. Modal contract is now upheld.

- [x] **RESOLVED — FilterChip non-interactive**
  `FilterChip` now renders as `<div aria-hidden="true">` with no role, no tabIndex, and `cursor: 'default'`. The chip is excluded from the accessibility tree. WCAG 4.1.2 failure is cleared.

---

### Critical Issues

- [ ] **Focus ring — Windows High Contrast Mode: focus ring is invisible on SignalRow and close button (WCAG 1.4.11 / 2.4.7)**
  `SignalRow.jsx` lines 78-79: the row uses `outline: '2px solid transparent'` but delivers the actual focus indicator exclusively via `boxShadow`. In Windows High Contrast Mode, `box-shadow` is suppressed by the OS — only `outline` and `border` are rendered. The transparent outline means keyboard users on WHCM see no focus ring on any signal row. The close button in `LiveFeedPanel.jsx` lines 211-212 has the same gap (`outline: '2px solid transparent'`, focus ring via `boxShadow` only).
  Fix: Make `outline` respond to the focused state in addition to `boxShadow`. In `SignalRow.jsx` change line 78 to `outline: focused ? '2px solid ' + color.link : '2px solid transparent'`. Apply the same change to `LiveFeedPanel.jsx` line 211: `outline: closeFocused ? '2px solid ' + color.link : '2px solid transparent'`. The `boxShadow` can remain for non-WHCM browsers — the two properties are not mutually exclusive.

---

### Moderate Issues

- [ ] **Scroll container `tabIndex={0}` creates a ghost focus stop inside the trap (WCAG 2.4.3)**
  `LiveFeedPanel.jsx` line 237: the `role="list"` scroll div still carries `tabIndex={0}`. Flagged in Cycle 1 and not addressed. It now has a compounding effect: the focus trap query at line 75 (`querySelectorAll('button, [tabindex="0"]')`) picks up this container as a focusable element. The Tab sequence becomes: Close button > scroll container div (no label, no action) > SignalRow 1 > ... > SignalRow N > wraps. The scroll container stop is announced by screen readers as a focusable group with no meaningful content.
  Fix: Remove `tabIndex={0}` from the scroll container div (line 237). The container scrolls via arrow keys once a child row holds focus; focus on the container itself is redundant and pollutes the trap's focusable list.

- [ ] **Count tag wrapper `<div>` has `aria-label` but no `role` — label has no effect (WCAG 4.1.2)**
  `SignalRow.jsx` lines 162-165: `<div aria-label={countAriaLabel}>` has no ARIA role. A plain `<div>` has no implicit role, so the `aria-label` is orphaned and screen readers will not announce the badge count. Flagged in Cycle 1 and not addressed.
  Fix: Add `role="img"` to the wrapper: `<div role="img" aria-label={countAriaLabel} style={{ flexShrink: 0 }}>`.

- [ ] **Close button tap target is 28x28px — below 44x44px minimum (WCAG 2.5.5)**
  `LiveFeedPanel.jsx` lines 196-197: `width: 28, height: 28`. Flagged in Cycle 1 and not addressed.
  Fix: Add `padding: 8` to the button (effective touch area becomes 44x44px) and `boxSizing: 'content-box'` so the visual size stays 28px. Add `margin: -8` to offset any layout shift in the header flex row.

- [ ] **ErrorState disabled "Try again" span uses `onSurfaceDisabled` — fails WCAG AA contrast (WCAG 1.4.3)**
  `LiveFeedPanel.jsx` line 456: the static `<span>` rendered when `onRetry` is undefined uses `color: color.onSurfaceDisabled` (`#95a1b6`, ~2.4:1 on white). This is the same token the Cycle 1 Critical timestamp fix corrected. The secondary instance was called out in the Cycle 1 fix description body but was not acted on.
  Fix: Remove the static span entirely when `onRetry` is undefined — the body copy "Check your connection and try again." already provides the instruction. If the label must be retained, replace the token with `color.onSurfaceVariant` (`#646f87`, ~5.7:1).

- [ ] **ErrorState retry link has no visible focus indicator (WCAG 2.4.7)**
  `LiveFeedPanel.jsx` line 433: the `<a href="#">` has `textDecoration: 'none'` and no `onFocus`/`onBlur` handlers. Gmail's host-page CSS commonly resets anchor outline, leaving this link with no visible focus state in the extension context. Flagged in Cycle 1 and not addressed.
  Fix: Add `onFocus={e => { e.currentTarget.style.boxShadow = '0 0 0 2px ' + color.link }}` and `onBlur={e => { e.currentTarget.style.boxShadow = 'none' }}` to mirror the close button pattern.

---

### Minor Issues

- [ ] **Date group headers are `<h3>` with no preceding heading levels in the tree (WCAG 1.3.1)**
  `LiveFeedPanel.jsx` lines 249-263: "Today" / "Yesterday" render as `<h3>`. The panel title "Live Feed" is a `<span>`, not a heading element, so the heading tree jumps from nothing to level 3. Flagged in Cycle 1 and not addressed.
  Fix: Change the date headers to `<div role="none">`. The `role="list"` / `role="listitem"` structure already provides navigation structure for screen readers; heading semantics are unnecessary and create a malformed heading tree.

- [ ] **`relatedTo` whitespace-only string bypasses the null guard**
  `SignalRow.jsx` line 212: `{signal.relatedTo && (...)}`. A whitespace-only string (`"   "`) is truthy and renders a blank Line 3 element. Flagged in Cycle 1 Edge Cases and not addressed.
  Fix: Change to `{signal.relatedTo?.trim() && (...)}`.

- [ ] **`relatedTo` content excluded from row `aria-label`**
  `SignalRow.jsx` line 52: the aria-label omits the subject preview. Screen reader users never hear this contextual detail. Flagged in Cycle 1 Minor and not addressed.
  Fix: Append `relatedTo` when present: `` `${companyName} — ${signal.eventType}${signal.relatedTo?.trim() ? `, re: ${signal.relatedTo.trim()}` : ''}, ${signal.timestamp}${unreadSuffix}` ``

---

### Edge Cases

- [ ] **Single-focusable-element state in the focus trap (empty panel)**
  In the empty state, the only focusable element is the Close button — `first === last`. The trap wraps Tab back to Close on every press, locking the user to a single stop. This is technically correct behavior but is disorienting: the user cannot Tab out and must use Escape.
  Suggested handling: No code change required for current scope. Document in QA notes that Escape is the only exit path when the panel contains no signals. Consider populating `aria-describedby` on dialog open with the empty-state message so users know the panel state immediately on focus entry.

- [ ] **`allRead` flip produces no live region announcement**
  When `allRead` becomes `true`, the `, unread` suffix drops from every row aria-label simultaneously but no live region announces the state change. Screen reader users receive no feedback that signals have been marked as read. Flagged in Cycle 1 Edge Cases and not addressed.
  Suggested handling: Add a visually-hidden `<div role="status" aria-live="polite">` inside the panel that is updated to "All signals marked as read" when `allRead` transitions to `true`. A single `useEffect` on `allRead` is sufficient.

---

### Summary

All 4 Cycle 1 Critical issues are confirmed resolved: timestamp contrast, SignalRow keyboard focus, focus trap, and FilterChip non-interactive. One new Critical issue was introduced by the focus ring implementation: `box-shadow` is invisible in Windows High Contrast Mode and `outline` must also respond to the focused state on both the signal rows and the close button — this is a two-line fix. Five Moderate issues from Cycle 1 remain open and unaddressed (scroll container ghost focus stop, count tag missing `role="img"`, close button tap target, disabled "Try again" contrast, retry link focus ring) — all are one- to three-line fixes. The panel's keyboard navigation and focus containment are now functionally correct; the remaining work is targeted cleanup rather than structural repair.
