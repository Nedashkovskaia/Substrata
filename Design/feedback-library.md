# Substrata Feedback Library

A living record of recurring implementation feedback. Every agent reads this file before starting work.
When new feedback is given, it is added here so the mistake is never repeated.

---

## How to use this file

- Read it at the start of every task — after `foundations.md`, before anything else.
- Each entry has a **Rule**, a **Why** (the real-world problem it caused), and a **How to catch it** (what to look for in code).
- When auditing or implementing, check every entry that could apply to the current task.

---

## FB-001 — Layout rhythm: consistent horizontal padding across sibling sections

**Rule:** Every container (panel, card, modal, section) must use exactly one horizontal padding value across all of its sections — header, body, footer, dividers. If the header uses 24px side padding, the content below must also use 24px. If you change one, change all.

**Why:** A panel was built where the header had `padding: 16px 24px` and the content below had `padding: 16px`. This created a visible misalignment — content appeared to shift left/right relative to the header, breaking the visual "ruler" that makes layouts feel intentional.

**How to catch it:** In any container component, find all direct children that set `padding` or `paddingLeft`/`paddingRight`. Extract the horizontal values. They must all be identical. If they differ, flag as SHOULD-FIX.

---

## FB-002 — Same-row element height: all elements in a flex row must be the same height

**Rule:** Every element placed on the same horizontal row (flex row, inline group) must either share the same explicit height, or the row must use `alignItems: 'center'` to handle height differences. Never place elements with mismatched heights next to each other without alignment.

**Why:** An input field (40px) was placed next to a button with `minHeight: 44px` (required for touch targets). The button was visibly taller, creating a jagged, misaligned footer strip. The fix was to match both to 44px.

**Common pairs to check:**
- Input field + Button (most common)
- Icon button + Text button
- Chip/Tag + Input
- Any two components in the same action row

**How to catch it:** Find all flex rows. For each, collect the explicit `height` or `minHeight` of every child. If values differ and there is no `alignItems: center` on the parent, flag as SHOULD-FIX.

---

## FB-003 — Icons must come from `/icons/library/` and must be verified to exist

**Rule:** All icons must be sourced from `/icons/library/`. Before writing any icon path, glob the directory and confirm the exact filename. Never guess a path. Never reference an icon you haven't verified exists.

**Why:** Multiple icons were broken (404) because paths were guessed or slightly wrong. Examples: `account plus-state-filled.svg` has a space in the filename — easy to miss. `arrow-down.svg` exists in the root `/icons/` folder but has a dangerous red fill fallback (`fill="var(--fill-0, #F0384A)"`) — using the wrong folder caused red icons to appear throughout the UI.

**Specific known pitfalls:**
- `/icons/arrow-down.svg` — has red fallback fill, DO NOT USE for neutral icons. Use `/icons/library/arrow-down.svg` instead.
- Some filenames in `/icons/library/` contain spaces (e.g., `account plus-state-filled.svg`, `account minus-state-filled.svg`, `account change.svg`) — always copy exact names from glob output.
- CSS variables (`var(--fill-0)`) set via inline style do NOT work inside SVGs loaded as `<img>` tags. SVGs load as separate documents. Never rely on CSS variable injection for `<img src="*.svg">`.

**How to catch it:** Grep the implementation for any `/icons/` path. For each path, verify it exists in the filesystem. Flag any unresolvable path as BLOCKING.

---

## FB-004 — Use existing DS components — never recreate them inline

**Rule:** Before implementing any UI element, check `src/components/ui/`. If a matching component exists, use it. Do not build a custom version inline.

**Why:** Count badges were implemented as custom `<div>` elements with hand-coded colors and fire icons. The design system already had a `Tag` component that handles all variants correctly. The custom version used the wrong contrast ratio for the success state (color.success `#10b981` on white text = 2.54:1, fails WCAG AA) and had a broken fire icon rendered via CSS filter. Using the `Tag` component fixed both.

**Current DS components to always prefer:**
- `Tag` — any count badge, label chip, status pill, or event counter
- `Logo` — any company logo, avatar, or monogram fallback
- `Button` — any clickable action
- Any other component in `src/components/ui/`

**How to catch it:** Grep the implementation for `<div` or `<span` elements that are styled to look like interactive or semantic UI elements. Compare against the `src/components/ui/` inventory. Flag any case where a DS component was available but bypassed as BLOCKING.

---

## FB-005 — Signal/notification cards: WHO is the logo, WHAT is the inline icon

**Rule:** In signal/notification cards (Live Feed, activity feeds), show two visual identifiers:
1. **Company logo** (32px, left column) — identifies WHO the signal is about
2. **Event type icon** (14–16px, inline with event sentence) — identifies WHAT happened

The event icon must live **inline with the sentence text**, not stacked below the company logo.

**Why:** When the event icon was positioned as a badge below the company logo (overlapping at the bottom center), the two icons visually competed. With generic fallback logos (building icon), both elements looked like unknown icons fighting each other. Moving the event icon to sit left of the event sentence text gave it clear semantic context — it explains the type of action described in the sentence.

**Implementation pattern:**
```jsx
{/* Line 2: event icon + sentence */}
<div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
  <img src={EVENT_ICON[signal.iconKey]} alt="" aria-hidden="true"
    style={{ width: 14, height: 14, flexShrink: 0, marginTop: 2, opacity: 0.55 }} />
  <span style={{ ... WebkitLineClamp: 2 ... }}>{signal.eventType}</span>
</div>
```

---

## FB-006 — Signal event types: full natural-language sentences, not labels

**Rule:** Signal/notification event descriptions must be written as full natural-language sentences, not short labels. They should be specific, name the actor, and explain exactly what happened.

**Why:** Short labels like "Email opened" or "Sentiment changed" don't tell the user enough to act on. Full sentences like "Your email is getting popular — Monte opened it 7 times" or "After a reply from Lisa G., the sentiment turned positive" are immediately scannable and actionable without needing to open the email.

**Pattern:** `[Actor] [verb phrase] [context]`
- Who did something (company or person name)
- What they did (specific action)
- Context if relevant (count, thread, document name)

---

## FB-007 — Outside-click panel toggle: ignoreRef pattern

**Rule:** When a button toggles a panel open/close, and the panel has an outside-click-to-close handler, the click handler must ignore the trigger button — otherwise the panel closes on mousedown and immediately reopens on click.

**Why:** The Live Feed panel was built with an outside-click handler that fired on mousedown. Clicking the fire button to close the panel: mousedown fired → handler closed panel → click fired → button re-opened panel. Net result: panel appeared to never close.

**Fix:** Pass the trigger button's ref as `ignoreRef` to the panel. In the outside-click handler, skip the close action if the click target is within `ignoreRef.current`.

```jsx
useEffect(() => {
  function handleMouseDown(e) {
    if (ignoreRef?.current?.contains(e.target)) return
    if (!panelRef.current?.contains(e.target)) onClose()
  }
  document.addEventListener('mousedown', handleMouseDown)
  return () => document.removeEventListener('mousedown', handleMouseDown)
}, [onClose, ignoreRef])
```

---

## FB-008 — Icon data: use iconKey field, not eventType string

**Rule:** When mapping signal/event data to icons, use a dedicated `iconKey` field — never derive the icon from the human-readable `eventType` string.

**Why:** `eventType` is a full natural-language sentence (FB-006). Trying to map from sentence text to an icon path is fragile, breaks on copy changes, and requires string matching. An `iconKey` like `email_opened` or `sentiment_positive` is stable, decoupled, and maps cleanly to a lookup table (`EVENT_ICON`).

**Pattern:**
```js
// In data:
{ eventType: 'Your email is getting popular — Monte opened it 7 times', iconKey: 'email_opened' }

// In component:
import { EVENT_ICON } from '../../data/liveFeedData'
const iconSrc = EVENT_ICON[signal.iconKey]
```

---

## FB-009 — SVG icons in <img> tags: use outline variants + opacity for grey

**Rule:** All library SVG icons have `fill="#070B12"` hardcoded. For the Live Feed signal rows, always use the `-state-outline.svg` variant (not `-state-filled.svg`). Apply `opacity: 0.65` to render them as `onSurfaceVariant` grey — at that opacity on white, `#070B12` renders ≈ `#64666B` which matches the design intent. Do NOT use brand yellow or CSS color-shift filters for these icons.

**Why:** An implementation used filled variants with opacity 0.4 (too light, too grey), then incorrectly switched to yellow (brand color) via CSS filter. The correct style for Live Feed icons is grey + outlined, matching the Figma design. The unread state is communicated through the green dot and warm background tint — not through icon color changes.

**How to catch it:** Check EVENT_ICON map — all values should be `-state-outline.svg`. Check icon `<img>` styles — should have `opacity: 0.65`, no `filter`, no brand color.

**Pattern:**
```jsx
// In liveFeedData.js:
email_opened: '/icons/library/email-opened-state-outline.svg'

// In SignalRow.jsx:
<img src={EVENT_ICON[signal.iconKey]} style={{ display: 'block', opacity: 0.65 }} />
```

---

## Adding new entries

When Anastasia gives feedback on an implementation problem, add a new entry following this format:

```markdown
## FB-NNN — [Short title of the rule]

**Rule:** [The rule in one clear sentence — what to always do or never do]

**Why:** [The real problem it caused — be specific about what was wrong and what the visual/functional consequence was]

**How to catch it:** [What to look for in code to catch this violation]
```

Increment the number. Keep entries terse. Focus on rules that will recur — not one-off bugs.
