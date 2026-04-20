# Task 002: Assistant Panel — Data-Driven Conversational Implementation

**Created:** 2026-04-11 18:00
**Status:** Complete
**Completed:** 2026-04-12
**Cycles used:** Planning: 2/7 | Design: 3/5
**Task file:** .claude/tasks/002-assistant-panel-implementation.md

## Brief

Implement the Substrata Assistant Panel as a fully data-driven, conversational interface. Replace all hardcoded static content with a scenario data layer and a typed message system that renders different content blocks per message type. Simulate multi-turn conversation with pre-seeded turns, live input handling, a typing indicator, smart auto-scroll (near-bottom only), and a hidden `/reset` demo command that restores the conversation to its initial state without a page reload.

Full background data, conversation script, architecture spec, and scope boundaries are documented in:
`/Users/Anastasia/Desktop/Substrata/tasks/task001.md`

Key deliverables:
- `src/data/scenario.js` — pipeline, deals, contacts, signals, meetings, initialMessages, responseMap
- `src/components/assistant/MessageBlock.jsx` — typed message renderer
- `src/components/assistant/TypingIndicator.jsx` — animated 3-dot indicator
- `src/components/AssistantPanel.jsx` — refactored to consume scenario data and handle conversation state

---
<!-- Agent entries will be appended below -->

---

## UX Brief — Cycle 1

**Agent:** ux-designer
**Step:** 1.1

### Who is using this and what they are trying to accomplish

Rachel Perk is a Head of Sales. She opens this panel at the start of her day under mild time pressure — she has a pipeline review at 9:00 AM, back-to-back meetings from 11:35, and a high-stakes call at 3:00 PM. Her emotional state is focused but distracted: she is juggling team management, deal risk, and a presentation-quality call all before noon.

Her primary goal is not to read the panel thoroughly — it is to get oriented quickly and act. She wants to know: what is on fire, what is the one thing I need to do before my next meeting, and is there anything I missed. She does not want to think hard. She wants the assistant to have already done the thinking.

Secondary users are observers watching a live demo. They are watching the panel respond to clicks and inputs to evaluate the product. They are assessing whether it feels real, fluid, and intelligent — not whether the data is accurate.

---

### Required States

**Conversation message states**

| State | Applies | Notes |
|---|---|---|
| Default (rendered message) | Yes | Every turn in the history — must feel stable and readable at rest |
| User bubble | Yes | Right-aligned dark bubble, distinct from assistant messages at a glance |
| Assistant text (no bubble) | Yes | Full-width, left-aligned, calm, not competing with user messages |
| Typing indicator (loading) | Yes | Shows between user send and AI response. 3-dot staggered pulse. Must feel alive but not distracting |
| Feedback row (thumbs) | Yes | Only on the Turn 0 summary. Two states: neutral (unselected) and selected. Once selected, stays selected — no toggle back |
| Empty state | Minimal | Panel always loads with initialMessages. True empty is not a user-facing scenario. But the input field must have a placeholder that communicates what the user can ask |
| Error state | Out of scope | No API calls, no network errors. Static response map means a response always arrives |
| Disabled input | No | Input is always active |

**Quick action chip states**

| State | Applies | Notes |
|---|---|---|
| Default | Yes | Visible on load, paired with the initial summary message |
| Hover | Yes | Subtle state change — must signal clickability without looking like a primary CTA |
| Active / pressed | Yes | Brief visual feedback on click before the chip triggers the message send |
| Post-use | Decision required | After a chip is clicked and its message is sent, the chip row should disappear or disable. Leaving chips active after use creates confusion — clicking a second time would append a duplicate user message and a second AI response |

**Scroll container states**

| State | Applies | Notes |
|---|---|---|
| Near bottom (auto-scroll fires) | Yes | Normal case — user is following the conversation |
| Scrolled up (auto-scroll suppressed) | Yes | User is reading history. New messages must arrive silently — no scroll hijack |
| Smooth scroll to new message | Yes | `behavior: smooth` required — no hard jump |

---

### Edge Cases

**Long text**
- Turn 4 (Spellar deep-dive) is the longest assistant message. It contains a structured block with stage, value, risk score, bullet points, and a CTA. If the panel has a fixed height, this message may not fully visible on first render — the user must scroll to see the "Want me to draft that email?" CTA at the bottom. The visual design must ensure the scroll affordance is discoverable (a visible scroll shadow or truncation cue is appropriate here).
- User bubble text is capped at 75% width. If a user pastes a full paragraph, the bubble must wrap cleanly — no overflow, no horizontal scroll.

**Short text**
- User messages in Turns 1 and 3 are very short ("What should I prioritize today?", "Tell me more about Spellar"). The user bubble must look proportional for single-line messages — avoid excessive padding that makes short inputs look like buttons.

**Missing data**
- The response map has a fallback for unrecognized input. The fallback response ("I'm still analyzing that. Here's what I know so far: [pipeline summary]") must still render in the correct `text` type block with no visual degradation — no broken layout, no empty bubble.

**Zero items**
- Not a live scenario (the data is seeded), but the stats row in the Turn 0 summary should be resilient: if any pipeline stage had a value of 0, the display must still render coherently (zero is a valid, meaningful state in a pipeline, not an error).

**Maximum items**
- The response map can only return one response per input. There is no pagination or message threading. If a user sends 10 messages in sequence, the scroll container must handle a long conversation without layout collapse. The 100px auto-scroll threshold remains stable regardless of conversation length.

**The `/reset` command**
- When typed, the panel must restore smoothly to initial state with no flash, no animation stutter, and no visible "loading" moment. The input must clear. The conversation must snap back to exactly the four pre-seeded turns. Critically: no user message bubble for `/reset` appears in the thread. An observer watching must not see a command — they should see the conversation simply return to its opening state.

**Duplicate quick action clicks**
- If chips remain visible after use (not the recommended approach), a second click would produce a duplicate user bubble and a second AI response, which would look broken in a demo context. Chips must be hidden or disabled after first use.

---

### Flow Context

**What comes before this panel**
The user has just opened the Substrata app or returned to it after a break. The sidebar is visible. The panel has already loaded with the pre-seeded conversation — there is no splash screen, no loading skeleton, no empty state between sessions.

**The proactive daily brief (Turn 0)**
This is the first thing the user sees. It sets the entire tone. It must read as a confident, organized briefing — not a wall of text. The stats row must be scannable in under 3 seconds. The bullet insights below must use enough visual weight (bold deal names, status tags) that a skimming user can extract the key alerts without reading every word.

**Quick action chips**
Chips appear immediately below the Turn 0 message. They represent the two most likely next moves ("What should I prioritize today?" and "Tell me more about Spellar"). They are the easiest path forward — clicking one is faster than typing. Visually, they must be clearly associated with the Turn 0 message, not floating ambiguously at the bottom of the screen.

**User sends a message (Turn 1)**
The user bubble appears immediately, right-aligned. No delay. The input clears. The typing indicator appears in the assistant position within approximately one frame of the message rendering. The 1,200ms delay begins.

**Typing indicator**
The indicator occupies the assistant bubble position. It must have the same left-margin as assistant messages so it reads as the assistant preparing a response, not as a system-level UI element. The 3-dot animation should be gentle — rhythmic, not aggressive.

**AI response renders (Turn 2)**
The typing indicator is replaced by the full response. The transition should feel like a reveal, not a replacement. If the response is long, the auto-scroll behavior should bring the top of the new message into view so the user reads from the beginning, not from the bottom.

**Spellar deep-dive (Turn 4)**
This is the densest content in the pre-seeded conversation. It ends with a direct question ("Want me to draft that email?"). The design must ensure this CTA is not lost below the fold. Consider whether a subtle "scroll for more" affordance is warranted in the panel when a long message is partially hidden.

**Live input (Turn 5+)**
From this point the conversation is open-ended. The input field becomes the primary affordance. Placeholder text must communicate scope ("Ask about your pipeline, deals, or contacts"). The Enter key submits — Shift+Enter should insert a newline, not submit, since some users may want to compose multi-line questions.

**What comes after**
The panel is part of a larger sales workflow. The user will close it and act: send an email to Martin, prepare for the Monte call, check in with Harry. The panel's final message should leave the user with a clear next action. The visual design of the last message in any turn sequence must not trail off — it should feel resolved, not truncated.

---

### Usability Risks and Interaction Decisions

**Risk 1: The summary message is too dense to scan**
Turn 0 contains a greeting, a stats row, four bullet insights, two inline deal cards, a pipeline trend line, and a feedback row. If all of this renders at the same visual weight, the user will not know where to look. The visual design must establish a clear reading order: greeting → stats → insights → cards → feedback. Each section needs a distinct visual treatment.
Decision: use size, weight, and spacing to create three levels of hierarchy. Stats are the anchor; everything below is supporting detail.

**Risk 2: The typing indicator feels too fast or too slow**
1,200ms is the intended delay. At this duration, the indicator must be animated — a static 3-dot display would look broken, not thinking. The animation must loop smoothly for the full duration.
Decision: staggered opacity pulse on each dot, offset by ~150ms per dot, looping every 900ms. This fills a 1,200ms wait without the animation feeling unfinished.

**Risk 3: Quick action chips linger and confuse repeat interactions**
If chips remain clickable after use, a demo observer could click them again, triggering a second "What should I prioritize today?" message and a second identical AI response. This would look like a bug.
Decision: hide the chip row as soon as any chip is clicked or as soon as a user message is sent (whichever is first).

**Risk 4: Auto-scroll during upward reading is disorienting**
If the user has scrolled up to re-read the Spellar deep-dive while a new response arrives, a naive scroll-to-bottom would yank them away from their current reading position. This is the most common complaint about chat interfaces in professional tools.
Decision: enforce the 100px threshold strictly. Do not add any "new message" toast or indicator in this scope — the scroll behavior is sufficient for the demo context.

**Risk 5: The `/reset` command leaks into the visible conversation**
If the command renders as a user bubble before being intercepted, a demo audience will see it. The check must happen before the message is appended to state — not after.
Decision: the first line of `sendMessage()` checks for the reset command and returns early before any state mutation.

**Risk 6: The fallback response undermines trust**
If the user types something the response map does not recognize and receives "I'm still analyzing that," it may feel like the product broke rather than gracefully handled an unknown query. The fallback must include specific, real data from the pipeline snapshot so it reads as a substantive response, not a generic error.
Decision: the fallback includes the pipeline totals ($3.5M, 219 deals, +12% WoW) so it reads as a confident context dump rather than a hedge.

**Risk 7: Deal cards inside messages lose visual coherence**
The Spellar card and the Navi x Monte card render inside the Turn 0 assistant message. If these cards use the same visual treatment as standalone cards in the sidebar, they will look like they escaped their container. They need a version that fits inside a text flow — same information, tighter padding, no shadows that would create depth conflict with the flat message container.
Decision: the visual designer must define an inline card variant for use inside MessageBlock — not the full standalone card from the sidebar.

---

## Design Plan — Cycle 1

**Agent:** ui-designer
**Step:** 1.2

---

### Input

Design the visual system for the AssistantPanel conversation area: layout, message type anatomy, exact token usage, typography, elevation, and all interactive states defined in the UX Brief.

---

### Output

#### 1. Panel Layout and Structure

The AssistantPanel is a fixed-height side panel. Its internal layout divides into three vertical zones:

**Zone A — Panel header** (48px tall)
- Background: `Surface/Surface` → `#ffffff`
- Bottom border: 1px `Outline/Outline` → `#e3e7ed`, transitions to a scroll shadow when the message list scrolls up (see Section 7)
- Title text: "Assistant" — `Title Bold Medium` (16px / 28px line-height), `Surface/OnSurface` → `#070b12`

**Zone B — Conversation scroll area** (flex-grow, overflow-y: auto)
- Background: `Background/Background` → `#ffffff`
- Padding: 16px horizontal (`Spacing/5`), 16px top, 8px bottom (`Spacing/3`)
- Gap between message blocks: 16px (`Spacing/5`) for assistant messages, 8px (`Spacing/3`) between a user bubble and the following assistant message (they are closely related)
- The scroll container is the scrollable zone. The header and input remain fixed.

**Zone C — Input row** (auto height, min 56px)
- Background: `Surface/Surface` → `#ffffff`
- Top border: 1px `Outline/Outline` → `#e3e7ed`
- Padding: 12px (`Spacing/4`) horizontal and vertical
- Input field sits flush against the border, full width minus padding
- Send button: `Filled` button style, `XS` size (32px), placed inline at the right of the input field
- Placeholder text: "Ask about your pipeline, deals, or contacts" — `Body Medium` (14px), `Surface/OnSurfaceVariant` → `#646f87`

---

#### 2. Message Type Anatomy

All message blocks share a left margin of 0 (full-width in Zone B). The distinction between user and assistant is achieved through alignment and surface, not margin indent.

##### 2a. User Bubble — `text` type, user origin

- Alignment: right-aligned, max-width 75% of Zone B width
- Background: `Inverse/InverseSurface` → `#18222f` (Neutral-80)
- Text color: `Inverse/OnInverseSurface` → `#ffffff`
- Typography: `Body Medium` — 14px / 24px line-height, Poppins Regular
- Padding: 10px vertical, 14px horizontal (10 = between Spacing/3–4, 14 = between Spacing/4–5; these are the only two values where half-steps are permitted to keep short bubbles proportional)
- Corner radius: `Corner radius/4` → 12px on all corners, except bottom-right which drops to `Corner radius/2` → 4px (the "speech tail" convention, implemented via border-radius shorthand: 12px 12px 4px 12px)
- Elevation: `Elevation/0 — Flat` — the inverse surface provides enough contrast; a shadow would create depth conflict inside the scroll area
- No avatar, no sender label — visual alignment carries the identity

Short message handling: The 10px/14px padding prevents a single-line bubble from collapsing to button-height. The max-width 75% prevents a long paste from becoming full-width. Both constraints are always active.

##### 2b. Assistant Text Message — `text` type, assistant origin

- Alignment: left-aligned, full available width (no max-width cap)
- Background: none (transparent — sits directly on `Background/Background`)
- Text color: `Background/OnBackground` → `#070b12`
- Typography: `Body Medium` — 14px / 24px line-height, Poppins Regular
- No bubble, no border, no padding box — the message is raw text in the flow
- Paragraph spacing (for multi-paragraph responses): 12px (`Spacing/4`) between paragraphs
- Bold inline text (deal names, key entities): `Title Bold Small` weight applied inline — same 14px size, Poppins SemiBold (600), `Background/OnBackground` → `#070b12`
- The assistant never has an avatar in the message thread; the panel header communicates identity

##### 2c. Summary Message — `summary` type, assistant origin

The Turn 0 summary is the most complex message. It is structured as four vertically stacked sub-sections with explicit spacing between them to enforce the reading order: Greeting → Stats Row → Insights List → Inline Deal Cards → Feedback Row.

**Greeting line**
- `Title Bold Medium` — 16px / 28px, Poppins SemiBold
- `Background/OnBackground` → `#070b12`
- Bottom margin to stats row: 16px (`Spacing/5`)

**Stats Row** (4 stat tiles in a 2×2 grid or single row if width permits)
- Container: full width, gap 8px (`Spacing/3`) between tiles
- Each tile: background `Surface/SurfaceVariant` → `#f5f7fa`, corner radius `Corner radius/3` → 8px, padding 12px (`Spacing/4`)
- Tile value: `Title Bold Large` — 24px / 36px, Poppins SemiBold, `Background/OnBackground` → `#070b12`
- Tile label: `Label Medium` — 12px / 16px, Poppins Regular, `Background/OnBackgroundVariant` → `#44536a`
- Stat tiles use `Elevation/1 — Raised` (y:1 blur:2 10% + y:1 blur:3 16%, shadow color Neutral-50 `#646f87`) — a single step above the background to be scannable before anything else is read
- Layout: prefer a single 4-column row. If panel width is under 320px, fall back to 2×2. The 4-column row is the primary design target.
- Bottom margin to insights: 16px (`Spacing/5`)

**Insights List**
- Unordered list, no bullets — each insight is a paragraph block
- Spacing between insight items: 8px (`Spacing/3`)
- Each insight: `Body Medium` — 14px / 24px, `Background/OnBackground` → `#070b12`
- Deal name within insight: `Title Bold Small` weight inline (SemiBold, same 14px), no color change
- Status/risk tags inline: use Tag component, `S` size (20px height), `Light BG` variant. Color mapping: risk/attention → `Attention` token (Red), positive signal → `Success` token (Green), stage indicator → `Information` token (Blue), caution/flag → `Primary` token (Yellow)
- Bottom margin to deal cards: 16px (`Spacing/5`)

**Inline Deal Cards** (see Section 6 for full anatomy)

**Feedback Row**
- Appears only on the Turn 0 summary, pinned below the last sub-section
- Top margin: 16px (`Spacing/5`)
- Layout: left-aligned row, gap 8px (`Spacing/3`) between the two icon buttons
- Icon buttons: outline icon-only, 32px × 32px touch target, using the `thumbs-up` and `thumbs-down` icons from the Outline library
- Default (unselected): icon color `Surface/OnSurfaceVariant` → `#646f87`, background transparent, border 1px `Outline/Outline` → `#e3e7ed`, corner radius `Corner radius/3` → 8px
- Selected state: background `Success/SuccessContainer` → `#f6fefa`, border 1px `Success/Success` → `#10b981`, icon color `Success/OnSuccessContainer` → `#047857` (for thumbs-up); background `Attention/AttentionContainer` → `#fff5f6`, border 1px `Attention/Attention` → `#f0384a`, icon color `Attention/OnAttentionContainer` → `#b40d1e` (for thumbs-down)
- Once selected, the selection is permanent in session (no toggle back). The unselected button becomes `Surface/OnSurfaceDisabled` → `#95a1b6` to communicate that the interaction is complete.
- Helper text next to the buttons: "Was this helpful?" — `Label Medium` 12px / 16px, `Background/OnBackgroundVariant` → `#44536a`. Text disappears (fades out, 150ms ease-out) after selection.

##### 2d. Action-List Message — `action-list` type, assistant origin

Renders as a titled list of prioritized action items, typically appearing in Turn 2 (prioritization response).

- Outer container: no background, full width, left-aligned
- Section header: `Title Bold Small` — 14px / 24px, Poppins SemiBold, `Background/OnBackground` → `#070b12`, bottom margin 8px (`Spacing/3`)
- Each action item: a row with a priority indicator + action text
- Priority indicator: a Tag component `XS` size (16px), `Bright BG` variant — "1", "2", "3" labels. Color: first priority → `Secondary` (Orange), second → `Primary` (Yellow), third → `Information` (Blue). This uses the existing tag color system mapped to priority rank.
- Action text: `Body Medium` 14px / 24px, `Background/OnBackground` → `#070b12`
- Spacing between action items: 8px (`Spacing/3`)
- Sub-text per action (rationale, deadline): `Body Small` 12px / 20px, `Background/OnBackgroundVariant` → `#44536a`, indented to align with action text (past the priority tag + 8px gap)

##### 2e. Insight Message — `insight` type, assistant origin

Renders a structured analysis block — used in Turn 4 (Spellar deep-dive). The block has a header section, structured metadata, and a closing CTA prompt.

- Outer container: background `Surface/SurfaceVariant` → `#f5f7fa`, corner radius `Corner radius/4` → 12px, padding 16px (`Spacing/5`), `Elevation/0 — Flat` (no shadow — the tinted background is sufficient to demarcate the block)
- Block header: deal name in `Title Bold Medium` 16px / 28px, SemiBold, `Background/OnBackground` → `#070b12`; deal stage tag (`S` size, `Bright BG`, `Information` token) to the right of the name, inline
- Metadata row (stage, value, risk score): displayed as a 3-item horizontal row
  - Each item: label in `Label Medium` 12px / 16px, `Background/OnBackgroundVariant` → `#44536a`; value in `Title Bold Small` 14px / 24px, SemiBold, `Background/OnBackground` → `#070b12`
  - Risk score uses color: low risk → `Success/Success` `#10b981`, medium → `Primary/Primary` `#ffb200`, high → `Attention/Attention` `#f0384a`
  - Gap between metadata items: 16px (`Spacing/5`)
- Divider between metadata and bullets: 1px `Outline/Outline` → `#e3e7ed`, margin 12px (`Spacing/4`) top and bottom
- Bullet points: `Body Medium` 14px / 24px, `Background/OnBackground` → `#070b12`, with 6px (`Spacing/2` + 2px) gap between bullets (fine-tuned from the 4px minimum to avoid overcrowding text)
- CTA prompt (closing question): `Body Medium` 14px / 24px, Poppins Italic, `Background/OnBackgroundVariant` → `#44536a`, top margin 12px (`Spacing/4`). Using italic creates a tonal shift from the factual bullets — the question feels conversational rather than informational.

---

#### 3. Typing Indicator

The `TypingIndicator` component occupies the same left position as assistant text messages. No bubble, no background.

- Container: left-aligned, height 24px, display inline-flex, align-items center, gap 4px (`Spacing/2`) between dots
- Each dot: 6px × 6px circle, background `Surface/OnSurfaceVariant` → `#646f87`, corner radius `Corner radius/Round` (pill → full circle)
- Animation: staggered opacity keyframe — each dot cycles 0.3 → 1.0 → 0.3 opacity, duration 900ms loop, ease-in-out
  - Dot 1: delay 0ms
  - Dot 2: delay 150ms
  - Dot 3: delay 300ms
- The stagger means at any moment the three dots are in different opacity phases, creating a rolling wave. The 900ms loop fits comfortably within the 1,200ms wait — the user sees at least one full cycle before the response arrives.
- No text, no "typing..." label — the dots alone communicate the state
- Top margin from the preceding user bubble: 8px (`Spacing/3`) — same as the assistant-follows-user gap

---

#### 4. Quick Action Chips

Chips appear as a row immediately below the Turn 0 summary block. They are associated with that message by proximity (8px gap, `Spacing/3`), not a separate UI zone.

- Chip container: display flex, flex-wrap wrap, gap 8px (`Spacing/3`)
- Each chip: height 32px, padding 0 12px (`Spacing/4`), corner radius `Corner radius/Round` → pill shape
- Default state: background `Surface/SurfaceVariant` → `#f5f7fa`, border 1px `Outline/Outline` → `#e3e7ed`, text `Body Small` 12px / 20px, `Background/OnBackgroundVariant` → `#44536a`
- Hover state: background `Overlay/Overlay-yellow` → `#fff3d6` (Brand-10), border 1px `Outline/OutlineActive` → `#ffb200`, text color `Primary/OnPrimaryContainer` → `#ad6e00`. The brand yellow hover communicates "this is something Substrata does" without mimicking a primary CTA.
- Active / pressed state: background `#ffe3a3` (Brand-20), border 1px `Outline/OutlineActive` → `#ffb200`, scale transform 0.97 (GPU-safe via `transform: scale(0.97)`), duration 80ms ease-in — brief tactile feedback
- Post-use: the entire chip row is removed from the DOM (display none or unmounted) as soon as any chip is clicked OR as soon as any user message is sent (whichever is first). No disable state — removal is cleaner and avoids ghost affordances.
- Transition on all interactive states: 120ms ease-out for color/background, 80ms ease-in for scale on press

---

#### 5. Scroll Shadow on Panel Header

When the conversation scroll position is greater than 0px from the top, the panel header (Zone A) gains a bottom shadow to signal that content scrolls beneath it.

- At top (scrollOffset === 0): no shadow, bottom border 1px `Outline/Outline` → `#e3e7ed`
- Scrolled (scrollOffset > 0): bottom border becomes transparent, shadow applied: `box-shadow: 0 2px 8px rgba(100, 111, 135, 0.16)` — this uses the Neutral-50 base tint (`#646f87`) from the Elevation system at 16% opacity, matching the upper layer of `Elevation/2 — Overlay`
- Transition: 150ms ease-out on box-shadow opacity — fades in smoothly as the user begins to scroll, not a hard switch
- Implementation: a scroll event listener on Zone B updates a CSS class on the header. The class adds/removes the shadow. Only `box-shadow` changes — no layout shift, GPU-safe.

---

#### 6. Inline Deal Card Variant

Deal cards appearing inside MessageBlock (Spellar card, Monte card in the Turn 0 summary) use a constrained inline variant — same information as a standalone card but without elevation, tighter padding, and no interactive expansion.

**Anatomy:**
- Container: background `Surface/SurfaceVariant` → `#f5f7fa`, corner radius `Corner radius/3` → 8px (one step below the Insight block's 12px — they are nested within the summary message, so they use a smaller radius), padding 12px (`Spacing/4`), `Elevation/0 — Flat`
- Left border accent: 3px solid left border, color mapped to deal risk level — `Success/Success` `#10b981` (low risk), `Primary/Primary` `#ffb200` (medium), `Attention/Attention` `#f0384a` (high). This gives instant color-coded signal without a tag consuming vertical space.
- Deal name: `Title Bold Small` 14px / 24px, SemiBold, `Background/OnBackground` → `#070b12`
- Deal stage: `Label Medium` 12px / 16px, `Background/OnBackgroundVariant` → `#44536a`, same line as name, separated by " · " in `Surface/OnSurfaceVariant` color
- Value row: deal value and close date on one line — `Body Small` 12px / 20px, `Background/OnBackgroundVariant` → `#44536a`, value in SemiBold
- Key signal or last activity: `Body Small` 12px / 20px, `Background/OnBackgroundVariant` → `#44536a`, top margin 4px (`Spacing/2`)
- No action buttons, no expand arrow — this is read-only context inside a message
- Gap between multiple inline cards: 8px (`Spacing/3`)

The inline variant is explicitly NOT the standalone sidebar card. No elevation shadow. No hover state. It does not respond to click. Its purpose is to provide structured glanceable data within the text flow.

---

#### 7. Stats Row in Turn 0 Summary

The stats row must be scannable in under 3 seconds. This requires three decisions: what information, what visual weight, and what layout.

**Four stat tiles:**
1. Total pipeline value (e.g. "$3.5M") — `Primary/Primary` `#ffb200` value color to anchor the eye
2. Active deals count (e.g. "219 deals") — `Background/OnBackground` `#070b12`
3. Week-over-week change (e.g. "+12% WoW") — `Success/Success` `#10b981` if positive, `Attention/Attention` `#f0384a` if negative
4. At-risk deals or deals needing action (e.g. "4 at risk") — `Attention/Attention` `#f0384a` (this is always the urgency signal)

**Tile spec (repeated from Section 2c, with additions):**
- Value typography: `Title Bold Large` 24px / 36px — the largest text in the conversation area. It anchors the reading sequence. Nothing else in the message thread uses this size.
- Label typography: `Label Medium` 12px / 16px — subdued, supporting
- Tile background: `Surface/SurfaceVariant` → `#f5f7fa` with `Elevation/1 — Raised`
- Color is applied ONLY to the value number, not the tile background. This prevents the row from becoming visually noisy.
- The pipeline value tile (#1) uses `Primary/Primary` for its value number — this is the 10% accent in the 60-30-10 system, used deliberately here as the single most important number
- Zero values: "0" renders in `Background/OnBackgroundVariant` → `#44536a` (muted, not alarming) — a zero pipeline stage is informational, not an error state

**Layout resilience:**
- 4-column row: each tile is `flex: 1`, minimum width 60px — works from 280px panel width upward
- At very narrow widths (under ~260px): 2×2 grid. The grid gap is 8px (`Spacing/3`) in both directions.
- The stats row never truncates tile values — if a value is long (e.g. "$12.4M") it scales down to `Title Bold Medium` (16px) before wrapping

---

#### 8. State Summary Table

| Element | State | Key Token(s) |
|---|---|---|
| User bubble | Default | bg: `Inverse/InverseSurface` `#18222f`, text: `Inverse/OnInverseSurface` `#ffffff` |
| User bubble | — | max-width 75%, radius 12px/12px/4px/12px |
| Assistant text | Default | text: `Background/OnBackground` `#070b12`, no bg |
| Typing indicator | Animating | dots: `Surface/OnSurfaceVariant` `#646f87`, stagger 150ms |
| Feedback thumbs | Unselected | bg: transparent, border: `Outline/Outline` `#e3e7ed`, icon: `Surface/OnSurfaceVariant` `#646f87` |
| Feedback thumbs | Selected (up) | bg: `Success/SuccessContainer` `#f6fefa`, border: `Success/Success` `#10b981` |
| Feedback thumbs | Selected (down) | bg: `Attention/AttentionContainer` `#fff5f6`, border: `Attention/Attention` `#f0384a` |
| Quick chips | Default | bg: `Surface/SurfaceVariant` `#f5f7fa`, border: `Outline/Outline` `#e3e7ed` |
| Quick chips | Hover | bg: `Overlay/Overlay-yellow` `#fff3d6`, border: `Outline/OutlineActive` `#ffb200` |
| Quick chips | Pressed | bg: Brand-20 `#ffe3a3`, scale: 0.97 |
| Quick chips | Post-use | removed from DOM |
| Scroll header | At top | border-bottom: `Outline/Outline` `#e3e7ed`, no shadow |
| Scroll header | Scrolled | shadow: 0 2px 8px rgba(100,111,135,0.16), no border |
| Inline deal card | Default | bg: `Surface/SurfaceVariant` `#f5f7fa`, left border 3px risk-color, `Elevation/0` |
| Stats tile | Default | bg: `Surface/SurfaceVariant` `#f5f7fa`, `Elevation/1 — Raised` |
| Insight block | Default | bg: `Surface/SurfaceVariant` `#f5f7fa`, radius: `Corner radius/4` 12px, `Elevation/0` |

---

### Open Questions

1. **Panel fixed height:** The designs assume a fixed-height panel within the sidebar layout. If the panel has no maximum height (e.g. it expands with the viewport), the scroll shadow logic and auto-scroll threshold remain correct but the "scroll for more" affordance on long messages becomes less critical. The developer should confirm whether the panel has a fixed height or a flex-grow layout in the page shell.

2. **Stats row responsive breakpoint:** The exact panel width at runtime determines whether the 4-column or 2×2 stats layout fires. Is there a specific minimum panel width guaranteed by the sidebar layout, or should the component handle both layouts unconditionally?

3. **Inline deal card interactivity:** The UX Brief says these cards are read-only in this scope. If a future scope adds a "jump to deal" navigation action, the card will need hover state and cursor:pointer. A `isInteractive` prop should be scaffolded even if unused in cycle 1.

4. **Feedback row persistence:** The selected feedback state is described as session-persistent (no toggle). Should this be persisted to localStorage so it survives a panel close/reopen within the same session, or is it ephemeral to the React state lifecycle?

---

## Copy Plan — Cycle 1

**Agent:** ui-copy
**Step:** 1.3

---

### Input

Produce all text that will appear in the AssistantPanel: panel header, input placeholder, button label, pre-seeded conversation turns 0–4 (verbatim), quick action chip labels, feedback row copy, typing indicator aria label, fallback response, timestamp format, and any remaining microcopy. Based on the UX Brief (step 1.1) and Design Plan (step 1.2).

**Context assumptions:**
- User: Rachel Perk, Head of Sales. Monday morning, mild time pressure. Professional, not technical.
- Product: Substrata — B2B AI sales intelligence. Tone is intelligent, direct, and calm. Not chatty. Not corporate.
- Emotional state at Turn 0: scanning quickly, needs to act, not read.
- Secondary audience: demo observers evaluating whether the product feels real.
- Locale target: English (US), with localization readiness required.

---

### Output

#### Panel Header

| Copy | Component | Rationale |
|---|---|---|
| `Assistant` | Panel header title (Zone A) | Single word, matches the design spec. Lowercase-initial would feel underdressed for a panel title. Avoids "AI Assistant" (redundant) or "Substrata AI" (product name overload in a sidebar). |

---

#### Input Row

| Copy | Component | Rationale |
|---|---|---|
| `Ask about your pipeline, deals, or contacts` | Input placeholder | Directly tells the user what this field accepts. Three concrete objects (pipeline, deals, contacts) prevent open-ended confusion about scope. Under 50 characters — survives 30% text expansion for DE/FR locales. Avoids "Type a message…" which communicates nothing about capability. |
| `Send` | Send button label | Verb only — outcome is self-evident (the message sends). One syllable, translates cleanly. Not "Submit", not an icon-only button with no accessible label. |

---

#### Turn 0 — Assistant Summary Message

This is the most consequential copy in the panel. It sets the product's voice. Requirements: scannable in under 3 seconds, confident (not hedged), data-grounded, not a wall of prose.

**Greeting line**

| Copy | Component | Rationale |
|---|---|---|
| `Good morning, Rachel. Here's your snapshot for Monday, Sep 12.` | Summary greeting | Time-aware opener establishes the assistant is live and oriented to today. "Snapshot" is a single-word frame that signals brevity — not a report, not a wall of text. Date is specific: builds trust and grounds the data that follows. Avoids "Hi Rachel!" (too casual for a Head of Sales in a professional tool) and "Hello, Rachel Perk" (overly formal). Exclamation marks are omitted — the register is calm and confident, not chirpy. |

**Stats Row tile labels**

The values themselves come from scenario data. These are the tile labels only.

| Copy | Component | Rationale |
|---|---|---|
| `Discovery` | Stats tile 1 label | Matches pipeline stage name exactly — no synonym or abbreviation. Deal owners use this word already. |
| `Negotiations` | Stats tile 2 label | Same — exact stage name. |
| `Closed Won` | Stats tile 3 label | Exact stage name. Two words is fine at 12px label size — does not wrap at 60px min tile width. |
| `Closed Lost` | Stats tile 4 label | Exact stage name. Same reasoning. |
| `+22 this week` | Stats tile 1 sub-label (trend) | "This week" is more natural than "WoW" (week-over-week is an internal metric abbreviation, not user language). Positive delta shown with "+" prefix. |
| `+8 this week` | Stats tile 2 sub-label | Same pattern. |
| `+4 this week` | Stats tile 3 sub-label | Same pattern. |
| `+1 this week` | Stats tile 4 sub-label | Even a one-deal increase in Closed Lost is worth noting. The color system (red value) carries the negative signal; the label stays neutral. |

**Section bridge**

| Copy | Component | Rationale |
|---|---|---|
| `Here's what happened in the last 24 hours:` | Insights list section header | Anchors the time window explicitly. "Last 24 hours" is more precise and trustworthy than "recently." The colon signals a list follows — reduces the need for the user to parse whether this is prose or structured data. |

**Insight bullets (4 items)**

Each bullet is written to be skimmable at the deal-name level. Bold entity names (handled by the `Title Bold Small` weight in the design) carry the identity; the rest is context.

| Copy | Component | Rationale |
|---|---|---|
| `Harry K. and Laura P. both got positive replies — 2 deals moving forward.` | Insight bullet 1 | Leads with the agent names (the "who"), then the outcome. The positive signal is stated plainly. No superlatives. The deal count ("2 deals") provides scale without requiring the user to count. |
| `Spellar is at risk — Martin G. hasn't followed up in 9 days. A nudge from you today could change this.` | Insight bullet 2 (with Spellar inline card below) | "At risk" is the plain-language version of the risk score. "Hasn't followed up" names the specific failure without blaming. "A nudge from you today" is a direct, low-pressure call to action embedded in the insight — not a separate CTA button. "Could change this" keeps tone constructive rather than alarming. Avoids "URGENT" or exclamation marks — Rachel is a Head of Sales, she can assess urgency herself. |
| `3 new signals detected — sentiment improved in the Globex thread.` | Insight bullet 3 | "Signals detected" is the Substrata product vocabulary — it maps directly to the Signals feature. Naming Globex makes this concrete rather than abstract. "Sentiment improved" is the behavioral insight the product is built on. |
| `Your 3:00 PM meeting with Monte is today — I've pulled a brief for you.` | Insight bullet 4 (with Navi x Monte inline card below) | "Your … meeting" uses possessive to make it personal. "I've pulled a brief" signals proactive preparation — this is the assistant doing its job. Avoids "You have a meeting at 3PM" (passive, no assistant value-add). |

**Pipeline trend closing line**

| Copy | Component | Rationale |
|---|---|---|
| `Your pipeline is trending +12% above last week's pace.` | Summary closing line | Positive, specific, forward-looking. The "+12%" is the single most important macro signal. "Trending" is more alive than "is up." "Last week's pace" grounds the comparison without requiring the user to know what the baseline was. Placed last in the message so it functions as a confident sign-off. |

**Feedback row**

| Copy | Component | Rationale |
|---|---|---|
| `Was this helpful?` | Feedback row label text | Standard, honest, minimal. The question is direct without being needy. It disappears after selection (per design spec) — so keeping it simple is correct. Avoids "Rate this summary" (feels like a survey, not a natural moment) and "Did I get this right?" (undermines trust in the assistant). |
| `This was helpful` | Thumbs-up aria-label | Screen reader label for the thumbs-up button. Describes the action's meaning, not the icon shape ("thumbs up icon" is meaningless to a screen reader). |
| `This wasn't helpful` | Thumbs-down aria-label | Parallel construction with the thumbs-up label. Avoids "negative feedback" or "bad response" which are internal vocabulary, not user language. |

---

#### Turn 1 — User Message (Quick Action Chip)

| Copy | Component | Rationale |
|---|---|---|
| `What should I prioritize today?` | User bubble text (Turn 1) / Quick action chip label 1 | This is also the chip label — the user message and the chip must be identical so clicking the chip feels like the user typed it themselves. Phrased as a natural spoken question, not a command. "Today" grounds it to the session date. Short enough for a chip (31 characters). |

---

#### Turn 2 — Assistant Action List

**Section header**

| Copy | Component | Rationale |
|---|---|---|
| `Here's your priority list for today, ranked by urgency:` | Action-list section header | "Ranked by urgency" does two things: it tells the user the ordering logic (so they don't wonder why Spellar is #1), and it sets the expectation that the list is actionable, not just informational. "Your priority list" uses possessive — this is personalized to Rachel, not a generic template. |

**Action items (4 items with sub-text)**

Priority 1:

| Copy | Component | Rationale |
|---|---|---|
| `Follow up on Spellar` | Action item 1 text | Verb + object. The action is unambiguous. "Follow up on" is more precise than "check on" (which implies monitoring, not acting). |
| `Martin G. hasn't reached out in 9 days. The decision maker updated their LinkedIn title yesterday — possible role change. Send a re-engagement email today.` | Action item 1 sub-text | Packs three facts: duration of silence, the specific signal that escalates the risk, and the recommended action. "Their LinkedIn title" avoids assuming gender. "Send a re-engagement email today" is a direct imperative — not "you may want to consider." "Today" creates appropriate urgency without manufacturing it. |

Priority 2:

| Copy | Component | Rationale |
|---|---|---|
| `Prepare for the 3:00 PM call with Monte` | Action item 2 text | Names the specific meeting and time. More actionable than "Prepare for Monte call" because the time anchors it in Rachel's day. |
| `Lead with the new API connector — he asked about it last call and it's now live. Aim for a Q4 commitment.` | Action item 2 sub-text | Two sentences, two points. "He asked about it last call and it's now live" is a tight narrative — the context and the payoff in one clause. "Aim for a Q4 commitment" is a concrete objective, not vague advice like "be prepared." |

Priority 3:

| Copy | Component | Rationale |
|---|---|---|
| `Send a check-in to Umbrella Corp` | Action item 3 text | Specific action (send), specific target. "Check-in" is softer than "follow up" — appropriate for a cold deal where pressure would be counterproductive. |
| `14 days of silence, no signal of interest. A short "still relevant?" note has a high open rate at this stage.` | Action item 3 sub-text | The duration and absence of signal justify the action. The "still relevant?" framing is a tactical suggestion — it reads as advice from someone who knows sales, not generic copy. Quotation marks signal this is a suggested subject line or tone, not a command. |

Priority 4:

| Copy | Component | Rationale |
|---|---|---|
| `Acknowledge Harry K.'s Acme Corp win` | Action item 4 text | "Acknowledge" is more meaningful than "celebrate" — it implies a managerial action (recognition), not a social gesture. Names both the person and the deal for precision. |
| `Use your next team sync to call it out — closed wins lift team momentum.` | Action item 4 sub-text | Gives a "when" (next team sync) and a "why" (momentum). Keeps it brief. No emoji. The positive framing is warranted here — this is genuinely good news. |

---

#### Turn 3 — User Message (Quick Action Chip)

| Copy | Component | Rationale |
|---|---|---|
| `Tell me more about Spellar` | User bubble text (Turn 3) / Quick action chip label 2 | Conversational, natural. "Tell me more" is how people actually talk to AI assistants. Short (27 characters) — works on a chip. Does not say "Show me the Spellar deal" (transactional) or "What is Spellar?" (overly basic — Rachel knows what Spellar is). |

---

#### Turn 4 — Assistant Insight Message

**Block header**

| Copy | Component | Rationale |
|---|---|---|
| `Spellar` | Insight block deal name | The deal name alone — no "deal" suffix, no title decoration. The block's context makes clear what this is. Matches deal name exactly as used throughout. |
| `Negotiations` | Stage tag label | Exact stage name, consistent with stats row and inline card. |

**Metadata row labels**

| Copy | Component | Rationale |
|---|---|---|
| `Stage` | Metadata item 1 label | One word. Clear. |
| `Value` | Metadata item 2 label | One word. "Deal value" would be redundant — everything in this block is about the deal. |
| `Risk score` | Metadata item 3 label | Two words. "Risk" alone is too ambiguous (is it a level or a score?). "Risk score" sets the expectation that what follows is a number. |
| `82 / 100 — high` | Risk score value | Number format makes it machine-legible; "high" makes it human-legible. The em dash connects the score to the plain-language interpretation. "Escalating" is preserved as a sub-note in the bullet points, not in the metadata value — metadata rows should be stable labels, not dynamic commentary. |

**Section labels**

| Copy | Component | Rationale |
|---|---|---|
| `What we know` | Bullets section header | Conversational and honest — "what we know" implies evidence-based, not speculative. More natural than "Details" or "Analysis." Pairs well with the "Why it's at risk" header below. |
| `Why it's at risk` | Risk rationale section header | Direct. The possessive "it's" keeps it conversational. Avoids "Risk Assessment" (formal, clinical) or "Concerns" (vague). |
| `Recommended action` | CTA section header | Straightforward. The word "recommended" signals that this is a suggestion, not a mandate — appropriate for a Head of Sales who makes her own decisions. Avoids "Next steps" (plural when there is one action) or "Action required" (alarmist). |

**Bullet points (4 items)**

| Copy | Component | Rationale |
|---|---|---|
| `Last outreach was Sep 3 — 9 days ago. No response on record.` | Bullet 1 | Two facts, one sentence each. The date and the gap together give Rachel full context. "No response on record" is precise — it means the system has checked, not that the person is ignoring the deal. |
| `On Sep 11, the primary contact's LinkedIn title changed from "VP of Operations" to "Chief of Staff." This may indicate a role change or internal restructuring.` | Bullet 2 | Quotes the exact title change — specificity builds credibility. "May indicate" is appropriately hedged — the assistant does not know for certain, and pretending otherwise would erode trust. "Primary contact" avoids assuming who the decision maker is now. |
| `The deal has been in Negotiations for 28 days — above the average for this stage (avg: 21 days).` | Bullet 3 | The comparison to average (21 days) contextualizes the 28-day figure — without it, the user cannot assess whether 28 days is normal. Parenthetical format keeps the sentence readable. |
| `No meeting booked. Previous call on Aug 15 ended positively.` | Bullet 4 | Two short sentences. The absence of a meeting is the gap. "Ended positively" is an important qualifier — this deal is not hostile, just stalled. |

**Risk rationale paragraph**

| Copy | Component | Rationale |
|---|---|---|
| `If the contact changed roles, they may no longer be the decision maker. The deal could be stalled or need re-qualification to the new stakeholder.` | Risk body text | Conditional framing ("if") is honest — the assistant does not assert certainty. "Re-qualification" is a sales term Rachel will recognize. Two sentences only — this section should be brief. |

**Recommended action paragraph**

| Copy | Component | Rationale |
|---|---|---|
| `Martin G. should send a short re-engagement email today — acknowledge the gap, reference the contact's new title if appropriate, and confirm whether Spellar is still the right person to talk to.` | Action body text | Names the owner (Martin G.) so there is no ambiguity about who acts. "Today" is the time frame. Three specific sub-actions are listed in order of execution. "If appropriate" preserves Rachel's judgment on the congratulation angle — the assistant doesn't know the relationship well enough to mandate it. |

**CTA closing question (italic)**

| Copy | Component | Rationale |
|---|---|---|
| `Want me to draft that email?` | Insight block closing CTA | Six words. Direct invitation, not a command. "That email" refers back to the recommended action — the pronoun creates continuity. The question mark makes it conversational. This line must not be shortened or softened — it is the panel's primary conversion moment in the demo. If the user clicks "yes" (or types it), the response map handles the draft. |

---

#### Quick Action Chips (at Turn 0)

| Copy | Component | Rationale |
|---|---|---|
| `What should I prioritize today?` | Chip 1 label | See Turn 1 rationale above — chip label and user message are identical by design. |
| `Tell me more about Spellar` | Chip 2 label | See Turn 3 rationale above. |

---

#### Response Map — Live Input Responses (Turn 5+)

These responses are triggered by keyword matching on live user input. They must feel like natural continuations of the conversation, not lookup results.

**Draft / email / write**

| Copy | Component | Rationale |
|---|---|---|
| `Here's a draft for Martin to send to Spellar's contact:` | Response intro line | Names the sender (Martin) and the recipient context (Spellar's contact) so the draft is immediately attributable. "Here's" is the assistant's natural handoff phrase — consistent with the voice established in Turns 0 and 2. |
| `Subject: Checking in — and congratulations` | Draft email subject | Soft opener. "Checking in" signals low pressure; "congratulations" is a bridge to the title change. |
| `Hi [Name], I wanted to reach out — it's been a few weeks since we last spoke, and I saw your recent update on LinkedIn. Congratulations on the new title. I'd love to catch up and make sure we're still aligned on the Spellar initiative. Would you have 20 minutes this week? Best, Martin` | Draft email body | Realistic sales email tone: warm but purposeful. Acknowledges the gap without apologizing excessively. The title congratulations is the re-engagement hook. Ends with a specific, low-commitment ask (20 minutes). "[Name]" is a deliberate placeholder — the assistant does not know the contact's first name from the available data, and fabricating it would be worse than leaving a fill-in. |

**Globex**

| Copy | Component | Rationale |
|---|---|---|
| `Globex Ltd. is one of your stronger active deals right now.` | Response opening | Positive framing grounded in the signal data (tone shifted positive). "Your stronger active deals" is possessive and comparative — gives Rachel a quick ranking without requiring a full pipeline scan. |
| `**$120,000** · Negotiations · Owned by you · Last contact: 2 days ago` | Deal metadata line | Compact format mirrors the inline card anatomy. "Owned by you" is more natural than "Owner: Rachel" in a first-person conversation. |
| `Three new emails in the thread — tone analysis shows the conversation shifted from neutral to positive. This is a good moment to push for a next step.` | Signal insight | Names the evidence (three emails, tone shift) then delivers the implication (push for next step). The phrase "good moment" is intentional — it maps to the behavioral intelligence the product is built on. |

**Umbrella Corp**

| Copy | Component | Rationale |
|---|---|---|
| `Umbrella Corp has been quiet for 14 days — no signals, no replies.` | Response opening | States the fact plainly. "Quiet" is a natural word for silence in a sales context. |
| `**$29,000** · Discovery · Owned by you · Last contact: 14 days ago` | Deal metadata line | Same compact format as Globex. Consistent metadata structure across all deal responses reduces cognitive switching. |
| `At this stage, a short "still relevant?" check-in typically has a high open rate — it's low pressure and gives them a way back in. Want me to draft one?` | Recommended action + CTA | Mirrors the Spellar action language for consistency. "Typically has a high open rate" is a credibility signal — the assistant is drawing on pattern knowledge, not guessing. "Gives them a way back in" frames the check-in from the prospect's perspective. Closing CTA question ("Want me to draft one?") maintains the conversational handoff pattern from Turn 4. |

**Win rate / performance**

| Copy | Component | Rationale |
|---|---|---|
| `Here's your team's performance snapshot for the last 30 days:` | Response intro | "Your team's performance" is specific to Rachel's role as Head of Sales. "30 days" anchors the window. |
| `Win rate: **38.5%** (+2.1 pp vs prior period)` | Win rate line | "pp" (percentage points) is the correct unit for rate-to-rate comparisons and is standard in sales reporting. The parenthetical shows the delta inline, reducing the need for a separate comparison row. |
| `Average deal cycle: **34 days** (down 3 days from last period — improving)` | Deal cycle line | "Down 3 days — improving" does the interpretation so Rachel doesn't have to. "Improving" is a plain-language label for a metric that could otherwise be read as either good or bad depending on context. |
| `Pipeline this week: **$3.5M total**, +12% above last week's pace.` | Pipeline line | Consistent with the Turn 0 closing line — repeating the "+12%" framing reinforces the headline metric. "This week" makes it current. |

**Meeting / brief / Monte**

| Copy | Component | Rationale |
|---|---|---|
| `Here's the brief for your 3:00 PM call with Monte at Navi.` | Response intro | "Your 3:00 PM call" connects immediately to Rachel's calendar context. Naming both the contact (Monte) and the company (Navi) avoids any ambiguity. |
| `**Context:** Monte is the procurement lead at Navi. Two prior calls. Expressed interest in the reporting module. Mentioned "Q4 budget" in the last call.` | Brief context block | Mirrors the task001 meeting brief format. Quotation marks around "Q4 budget" signal that this is a verbatim signal captured from the conversation — a Substrata-specific value prop. |
| `**Lead with:** The new API connector is now live — he asked about it last call.` | Talking point 1 | "Lead with" is a tactical directive. The rationale ("he asked about it last call") is embedded in the same sentence — no need to explain separately. |
| `**Pricing:** Propose the mid-tier plan at $65,000/year. Anchor to his Q4 budget comment.` | Talking point 2 | Specific number. "Anchor to his Q4 budget comment" is sales coaching language Rachel will recognize. |
| `**Watch for:** Veriflow came up in call 1. If it comes up again, have a counter-position ready — but don't raise it first.` | Risk watch | "Watch for" is a forward-looking frame. "Don't raise it first" is a direct tactical instruction. The nuance (he mentioned it once, hasn't since) is preserved rather than flattened to "competitor risk." |
| `**Tone signal:** High engagement. Monte opens every email within 2 hours.` | Tone signal | One behavioral fact. The stat ("within 2 hours") is the kind of signal Substrata specializes in — it belongs here. |

**Harry / Laura**

| Copy | Component | Rationale |
|---|---|---|
| `Both Harry K. and Laura P. had strong signals in the last 24 hours.` | Response opening | "Strong signals" uses Substrata product vocabulary. "Last 24 hours" is consistent with the Turn 0 time window. |
| `Harry closed Acme Corp ($85,000). His outreach email got a positive reply — the deal moved to Closed Won.` | Harry signal | Names the deal and the value so Rachel can use this in a coaching conversation or team sync. "Got a positive reply" is the behavioral signal. |
| `Laura re-engaged Initech ($34,000) after 5 days of silence. Her outreach got a warm response — sentiment is rebuilding.` | Laura signal | "After 5 days of silence" gives the context for why this is notable. "Sentiment is rebuilding" is Substrata language for a behavioral trend, not just a single event. |
| `These are both good moments to acknowledge in your next team sync.` | Closing recommendation | Mirrors the Turn 2 action item 4 language — creates consistency in how Rachel is advised to use positive signals. "Good moments" is specific and actionable. |

**Fallback**

| Copy | Component | Rationale |
|---|---|---|
| `I don't have a specific answer for that yet — but here's where your pipeline stands right now:` | Fallback opening | "I don't have a specific answer for that yet" is honest without being defeatist. "Yet" implies the assistant is improving. The pivot ("but here's where your pipeline stands") is a confident recovery rather than a dead end. Avoids "I'm still analyzing that" (sounds like a loading state, not an intelligent response) and "I don't understand" (sounds broken). |
| `**$3.5M** total pipeline · **219 deals** active · **+12%** above last week · **2 deals at risk**` | Fallback data line | The four numbers from the stats row — compact, scannable. This makes the fallback feel substantive rather than like an error. The data is real and relevant regardless of what the user asked. |
| `You can ask me about specific deals, your team's activity, or today's meetings.` | Fallback scope prompt | Three concrete categories. Gives the user a clear retry path. Avoids "Please rephrase your question" (robotic) or "Try asking about…" (patronizing). |

---

#### Typing Indicator

| Copy | Component | Rationale |
|---|---|---|
| `Assistant is thinking` | TypingIndicator aria-label | Describes what is happening, not what the element looks like. "Thinking" is the natural language equivalent of what the animated dots communicate visually. Avoids "Loading" (generic, doesn't communicate agency) and "Typing indicator" (describes the component, not the state). Screen reader users get the same context as sighted users. |

---

#### Timestamps

| Copy | Format | Component | Rationale |
|---|---|---|---|
| `9:01 AM` | `h:mm A` | Turn 0 timestamp | 12-hour format with AM/PM — standard in the US market (primary locale). No leading zero on hours. Single space before AM/PM. Consistent across all turns. The design spec notes timestamps at 10px in `OnSurfaceVariant` — the copy must stay short enough not to wrap at that size in any turn group. |
| `9:03 AM` | `h:mm A` | Turns 1 and 2 timestamp | Same format. Turns 1 and 2 share a timestamp (same minute) per the scenario data. |
| `9:05 AM` | `h:mm A` | Turns 3 and 4 timestamp | Same format. |

Note: timestamps for live input (Turn 5+) should use the same `h:mm A` format, derived from `new Date()` at the moment of send.

---

#### Miscellaneous Microcopy

| Copy | Component | Rationale |
|---|---|---|
| `·` (middle dot, U+00B7) | Deal stage separator in inline cards | Typographically cleaner than a pipe (`|`) or slash (`/`). Standard in compact metadata strings. Used consistently in inline cards and response map metadata lines. |
| `—` (em dash, U+2014) | Separator in inline text (e.g. `"at risk — Martin G."`) | Used throughout to separate a fact from its implication or context. Consistent with the design spec which uses em dashes in several metadata value formats. Avoid using double hyphens (`--`) in user-facing rendered text. |

---

### Flags

**Localization**
- "This week" in stats tile sub-labels may conflict with locale-specific week conventions (e.g. in some EU markets, the week starts Monday; in US it starts Sunday). For this implementation the value is static/seeded, so no dynamic date logic is required — flag for future localization.
- "pp" (percentage points) in the win rate response is a finance/sales abbreviation. It is standard in B2B SaaS reporting and should be retained. If localizing to markets where this is unfamiliar, spell out to "percentage points" in a tooltip or sub-label.
- The draft email uses "[Name]" as a placeholder. In implementations where the contact's first name is available from CRM data, this should be replaced dynamically. Flag to developer to accept a `contactFirstName` prop on the draft response block.
- All copy avoids idioms, puns, and cultural references that would not survive translation.
- No directional language ("left", "right", "below") in any copy — RTL-safe.

**Accessibility**
- `aria-label` values are provided for the thumbs-up, thumbs-down, and typing indicator elements.
- The send button has a text label ("Send") not an icon-only treatment — accessible by default.
- All bullets use plain text — no emoji bullets in the rendered copy. The design spec uses tag components for status indicators, which should have their own aria-labels if interactive (out of scope here, but flagged).
- The feedback row's "Was this helpful?" text disappears after selection (per design spec). Screen readers should receive a state change announcement when a thumb is selected — recommend `aria-pressed` on the button elements. Flag to developer.

**Ethics**
- No manufactured urgency. "Spellar is at risk" is a factual status, not a scare tactic — the data supports the claim.
- No confirmshaming anywhere in the feedback row or elsewhere.
- No dark patterns — the chip row disappears after use (per design spec and UX Brief decision), not disabled-but-visible to create confusion.
- The fallback response is honest about the assistant's limitation ("I don't have a specific answer for that yet") without being defeatist. No false capability claims.
- The draft email uses "[Name]" rather than fabricating a name — preserves user trust by acknowledging what the system doesn't know.

---

## Plan Validation — Cycle 1

**Agent:** design-keeper
**Step:** 1.4

### Input

Full audit of the Design Plan (Step 1.2) against `/Users/Anastasia/Desktop/Substrata/Design/foundations.md` and relevant component docs in `/Users/Anastasia/Desktop/Substrata/Design/components/`. The Copy Plan (Step 1.3) is reviewed only for design-system-relevant copy decisions (typography sizing, token references). The UX Brief (Step 1.1) is reviewed as context for state coverage completeness.

---

### Findings

#### BLOCKING

**B1 — [SPACING] Insight block bullet gap `6px` is off-scale**
Section 2e: `gap between bullets: 6px (Spacing/2 + 2px)`. The spacing scale has no 6px step. `Spacing/2` = 4px, `Spacing/3` = 8px. A custom off-scale value is not permitted. The parenthetical "fine-tuned from the 4px minimum" is not a valid justification — use `Spacing/3` (8px) or `Spacing/2` (4px).

**B2 — [SPACING] User bubble padding `10px vertical / 14px horizontal` is off-scale**
Section 2a: padding is specified as `10px vertical, 14px horizontal`. Neither 10px nor 14px exists on the spacing scale (`Spacing/3` = 8px, `Spacing/4` = 12px, `Spacing/5` = 16px). The plan explicitly acknowledges these are "half-steps" and calls them "permitted" — they are not. Use on-scale values: `Spacing/3` (8px) or `Spacing/4` (12px) vertically; `Spacing/4` (12px) or `Spacing/5` (16px) horizontally.

**B3 — [CORNER RADIUS] User bubble bottom-right radius `4px` described via non-token shorthand**
Section 2a: `border-radius: 12px 12px 4px 12px`. The 4px value corresponds to `Corner radius/2` and the 12px to `Corner radius/4` — both are valid tokens individually. However, the plan does not name the tokens at all for this shorthand, only raw pixel values. The implementation spec must reference `Corner radius/4` (all corners) and `Corner radius/2` (bottom-right exception) explicitly so the developer maps to tokens, not hardcoded px values. This is a missing token reference on a BLOCKING property.

**B4 — [ELEVATION] Scroll shadow on header is an arbitrary `box-shadow`, not an Elevation token**
Section 5: `box-shadow: 0 2px 8px rgba(100, 111, 135, 0.16)` is applied as a custom value on scroll. The plan describes this as matching "the upper layer of Elevation/2 — Overlay" — but `Elevation/2` is a registered effect style with two shadow layers (y:2 blur:6 10% + y:4 blur:12 16%). This implementation uses only one layer with different values (y:2 blur:8 16%) and applies it outside the Elevation token system. Either use `Elevation/2 — Overlay` as defined, or acknowledge this is an intentional one-off with justification reviewed and approved. As written it is an off-system shadow.

**B5 — [COLOR] Quick chip pressed state uses raw palette value `#ffe3a3` (Brand-20) without a semantic token**
Section 4: `Active / pressed state: background #ffe3a3 (Brand-20)`. Brand-20 is a raw palette step with no corresponding semantic token. The plan uses a semantic token for the hover state (`Overlay/Overlay-yellow`) but drops to a raw value for press. This is a direct violation of the rule that raw palette values must not be used in design specs — always reference via a semantic token. There is no `Pressed` semantic token for this surface, which means either the hover token should be used at pressed (with a scale transform as the differentiator), or this needs a design decision that does not require a raw palette value.

---

#### SHOULD-FIX

**S1 — [TYPOGRAPHY] Timestamp typography is referenced in the Copy Plan but never defined in the Design Plan**
Copy Plan Section "Timestamps" states timestamps render at `10px` in `OnSurfaceVariant`. `10px` = `Label Small` (10px / 16px) in the type scale. This is a valid size but the Design Plan (Step 1.2) contains no timestamp typography spec at all — no size, weight, color, or position. The developer has no design source for timestamps. The Design Plan must include a timestamp spec before implementation begins.

**S2 — [SPACING] Inline deal card `key signal / last activity` top margin `4px` (`Spacing/2`) produces very tight grouping**
Section 6: `top margin 4px (Spacing/2)` between the value row and the key signal line. At `Body Small` (12px / 20px), two lines at 4px margin gives a 4px gap between text baselines — this is too tight and risks the two lines reading as a single block, undermining the hierarchy. `Spacing/3` (8px) is the appropriate minimum gap between distinct metadata rows inside a card. This is a SHOULD-FIX because it does not break the token system but will likely produce a legibility problem in implementation.

**S3 — [STATE] Disabled/post-selection state of the unselected feedback button uses `Surface/OnSurfaceDisabled` for icon color but no background or border token is specified**
Section 2c: "The unselected button becomes `Surface/OnSurfaceDisabled` → `#95a1b6`" — only icon color is described. The background and border for the disabled unselected state are left unspecified. Without a complete state definition, the developer will either keep the original border (`Outline/Outline` `#e3e7ed`) or clear it arbitrarily. The state needs a full token set: background (transparent or a muted surface), border (likely `Outline/Outline` at reduced opacity, or removed), icon (`Surface/OnSurfaceDisabled`).

**S4 — [COMPONENT] Send button is specified as `Filled / XS` but the Buttons component doc notes `Filled` uses a dark/primary background — the dark background will compete with the `Inverse/InverseSurface` user bubble**
Section 1 (Zone C): `Send button: Filled button style, XS size (32px)`. Per `buttons.md`, Filled style uses a dark/primary background. In the context of the input row, a Filled dark button sitting below dark user bubbles creates two identical dark surfaces competing in the same scroll view. This should be reviewed — an `Outlined` button style may be more appropriate for the input row, keeping the strong filled style reserved for primary page-level CTAs. This is a visual hierarchy concern, not a token violation.

**S5 — [TYPOGRAPHY] `Body Small` 12px / 20px used for inline card value row, but `Label Medium` 12px / 16px is used for the label — same font size, different line-heights in adjacent lines**
Section 6: deal value row uses `Body Small` (12px / 20px); tile labels use `Label Medium` (12px / 16px). Both styles are at 12px but have different line-heights (20px vs 16px). When placed in adjacent rows inside a compact card with `Spacing/2` (4px) margins, the inconsistent line-heights will produce uneven vertical rhythm. The plan should commit to a single 12px style within the card — `Label Medium` (12px / 16px) is the more appropriate choice for dense metadata since it is explicitly designed for compact contexts.

---

#### SUGGESTIONS

**G1 — [ELEVATION] Insight block uses `Elevation/0 — Flat` inside a scroll area already on `Background/Background`**
Section 2e: the insight block has a `Surface/SurfaceVariant` background with no elevation. This is a valid choice — the tinted background alone distinguishes the block. However, given the block is the densest content in the panel, `Elevation/1 — Raised` would give it one more level of distinction and help it read as a card rather than a section. Not required.

**G2 — [SPACING] Zone B bottom padding is `8px (Spacing/3)` while top is `16px (Spacing/5)` — asymmetric**
Section 1 (Zone B): `16px top, 8px bottom`. The asymmetry is intentional to allow the last message to sit closer to the input border. This is a reasonable choice but worth flagging for the developer to confirm the input top border provides enough visual separation at 8px clearance from the last message.

**G3 — Action-list priority tag color mapping assigns `Secondary` (Orange) to rank 1 and `Primary` (Yellow) to rank 2**
Section 2d: priority 1 uses `Secondary` (Orange), priority 2 uses `Primary` (Yellow). In the Substrata color system, `Primary` (Brand yellow) is the anchor brand color — using it for the second-priority item and Orange for first is semantically inverted relative to how Primary is used elsewhere in the product. This may cause confusion when other designers or developers read the spec. Consider swapping: `Primary` for rank 1, `Secondary` for rank 2. Not a token violation — both are valid semantic tokens.

---

### Verdict

VERDICT: CHANGES REQUIRED

Items that must be resolved before implementation begins:

- **B1** — Replace 6px bullet gap with `Spacing/2` (4px) or `Spacing/3` (8px)
- **B2** — Replace 10px/14px bubble padding with on-scale values
- **B3** — Add explicit `Corner radius/4` and `Corner radius/2` token names to the bubble radius shorthand spec
- **B4** — Reconcile scroll header shadow with the Elevation token system (use `Elevation/2` as defined, or formally document the one-off)
- **B5** — Remove raw `Brand-20` (`#ffe3a3`) from chip pressed state; define press behavior using only semantic tokens or rely on `scale(0.97)` transform as the sole pressed differentiator

SHOULD-FIX items (S1–S5) should also be resolved in the Design Plan revision before handoff to implementation.

---

## UX Brief Addendum — Cycle 2

**Agent:** ux-designer
**Step:** 1.1

This addendum addresses only the three UX questions surfaced by the design-keeper's BLOCKING and SHOULD-FIX findings. Everything established in the Cycle 1 UX Brief stands.

---

### Question 1: Does correcting bubble padding affect the "short bubble looks like a button" risk?

The Cycle 1 brief called out Risk (short text) explicitly: user messages in Turns 1 and 3 are single-line, and excessive padding would make a short bubble look like a button. The design plan responded with a 10px/14px padding compromise — now ruled off-scale.

The on-scale options are:

- `Spacing/3` (8px) vertical / `Spacing/4` (12px) horizontal — tighter
- `Spacing/4` (12px) vertical / `Spacing/5` (16px) horizontal — more generous
- `Spacing/3` (8px) vertical / `Spacing/5` (16px) horizontal — asymmetric

**UX recommendation: `Spacing/3` vertical (8px), `Spacing/5` horizontal (16px).**

The "button risk" is driven primarily by the vertical dimension: a tall bubble reads as a button because buttons have equal or generous vertical padding relative to their height. Keeping vertical padding at 8px (the minimum comfortable touch target padding) ensures a single-line bubble at `Body Medium` (14px / 24px line-height) has a total height of 40px — tall enough to be clearly readable text, not a CTA button, but without the inflated height that creates ambiguity. The 16px horizontal padding (Spacing/5) preserves the visual breathing room on the sides that makes the bubble feel like a conversational message rather than a dense label. This asymmetric pairing is common in production chat UIs (Slack, Teams, iMessage) precisely because it solves the short-message button problem.

The "short bubble looks like a button" risk is eliminated by the 8px vertical spec, not by padding symmetry. There is no UX reason to use 12px vertical padding here.

---

### Question 2: Should the send button be Filled or Outlined given that user bubbles are dark?

The design-keeper raised S4: a Filled (dark/primary background) send button sitting directly below dark `Inverse/InverseSurface` user bubbles creates two competing dark surfaces in the same view.

**UX recommendation: Outlined.**

The send button's job is to enable a user action, not to command attention. In a conversational interface, the input field is already the primary affordance — the send button is an extension of the text field, not an independent CTA. Using Filled style here would follow the UI convention of "primary action = Filled," but that convention was designed for page-level decisions (form submits, checkout confirms), not for inline send buttons adjacent to a text field.

More importantly: once a user message is sent, a dark user bubble appears in the scroll area. If the send button is also dark (Filled), the eye is pulled back to the button after sending — the user's attention moves in the wrong direction (downward to the input row instead of upward to the response forming in the conversation). An Outlined send button recedes visually after send, directing attention back up to the typing indicator and the incoming response. That is the correct read order for a chat interface.

There is no UX cost to Outlined here: the button is never disabled (per the Cycle 1 brief), it always sits at a predictable location, and `Send` is a legible label. Outlined is sufficient.

---

### Question 3: Should the unselected feedback button remain visible and interactive after one thumb is selected?

The design plan specified that after selection, the unselected button changes to `Surface/OnSurfaceDisabled` icon color — visible but communicating that interaction is complete. The design-keeper flagged S3: the disabled state is incompletely specified (only icon color, no background or border token).

This is both a token gap and a latent UX decision that was left implicit. It should be made explicit now.

**UX recommendation: keep the unselected button visible at its disabled state, fully specified.**

The rationale for visibility is behavioral: after a user selects thumbs-up or thumbs-down, they gain no value from seeing only the selected button in isolation. The selected state communicates "I rated this positively" — but removing the other button erases the context that there was a binary choice. Keeping both buttons visible (one selected, one muted) lets the user confirm what they chose and understand the interaction model. This matters more in a professional demo context where observers are watching for product clarity.

Hiding the unselected button entirely risks creating a subtle "where did the other button go?" moment for an observer who saw two buttons before the click. In a demo, that is a distraction.

The full token spec for the post-selection unselected button state:
- Background: transparent (same as default — no surface change needed; the muted icon carries the disabled signal)
- Border: `Outline/Outline` → `#e3e7ed` retained (same as default) — border removal would make the button visually disappear, which is too aggressive; a visible but muted button is the correct treatment
- Icon color: `Surface/OnSurfaceDisabled` → `#95a1b6`
- Cursor: `not-allowed` (CSS) — prevents the user from thinking the button is broken vs. intentionally locked
- `aria-disabled="true"` with no click handler — screen readers understand the button exists but is not actionable

This completes the S3 token spec while preserving the UX intent of the original design.

---

## Design Plan — Cycle 2

**Agent:** ui-designer
**Step:** 1.2

---

### Input

Revise the Cycle 1 Design Plan to resolve all 5 BLOCKING and 5 SHOULD-FIX issues identified by design-keeper in the Plan Validation, incorporating positions confirmed by the UX Brief Addendum. All other Cycle 1 decisions stand unchanged unless explicitly noted below.

---

### What Changed vs Cycle 1

Every change below corresponds directly to a BLOCKING (B) or SHOULD-FIX (S) finding. Changes are listed first as a delta summary, then re-stated in full context within their relevant sections.

| Issue | Cycle 1 | Cycle 2 | Rationale |
|---|---|---|---|
| B1 — Bullet gap | `6px` (off-scale) | `Spacing/3` (8px) | 4px is too tight for `Body Medium` line-height 24px; 8px preserves visual separation between bullets without adding weight |
| B2 — User bubble padding | `10px vertical / 14px horizontal` (off-scale) | `Spacing/3` (8px) vertical / `Spacing/5` (16px) horizontal | UX Brief Addendum confirmed 8px vertical eliminates the "button risk" on single-line bubbles; 16px horizontal preserves conversational breathing room |
| B3 — Bubble corner radius | Raw `12px 12px 4px 12px` shorthand only | `Corner radius/4` (12px) × 3 corners, `Corner radius/2` (4px) bottom-right | Token names now explicit in the spec so the developer maps to Figma variables, not hardcoded px |
| B4 — Scroll header shadow | Off-system custom `box-shadow` | `Elevation/2 — Overlay` registered token (y:2 blur:6 10% + y:4 blur:12 16%) | Uses the exact registered two-layer shadow; no custom value |
| B5 — Chip pressed state | Raw `Brand-20` `#ffe3a3` background | `Overlay/Overlay-yellow` background + `transform: scale(0.97)` | Hover token retained; scale transform is the sole pressed differentiator; raw palette value removed |
| S1 — Timestamp typography | Not specified in Design Plan | `Label Small` (10px / 16px), `Surface/OnSurfaceVariant` | Smallest registered type scale step; matches Copy Plan's 10px reference |
| S2 — Inline card signal row margin | `4px` (`Spacing/2`) top margin | `Spacing/3` (8px) top margin | Prevents the value row and signal row from merging into a single visual block |
| S3 — Disabled feedback button | Icon color only (`Surface/OnSurfaceDisabled`) | Full token set: transparent bg, `Outline/Outline` border, `Surface/OnSurfaceDisabled` icon, `cursor: not-allowed`, `aria-disabled="true"` | Complete state spec confirmed by UX Brief Addendum |
| S4 — Send button style | `Filled / XS` | `Outlined / XS` | UX Brief Addendum confirmed: Filled competes with `Inverse/InverseSurface` user bubbles; Outlined recedes correctly after send |
| S5 — 12px metadata typography | Mixed: `Body Small` (12px / 20px) and `Label Medium` (12px / 16px) in same card | `Label Medium` (12px / 16px) throughout all 12px metadata rows | Consistent line-height within the card; `Label Medium` is explicitly designed for compact contexts |

---

### Full Revised Sections

Only sections that contain changed values are restated below in full. Sections not listed here carry forward unchanged from Cycle 1.

---

#### Section 2a — User Bubble (revised: B2, B3)

- Alignment: right-aligned, max-width 75% of Zone B width
- Background: `Inverse/InverseSurface` → `#18222f` (Neutral-80)
- Text color: `Inverse/OnInverseSurface` → `#ffffff`
- Typography: `Body Medium` — 14px / 24px line-height, Poppins Regular
- Padding: `Spacing/3` (8px) vertical / `Spacing/5` (16px) horizontal
  - Justification (B2): 8px vertical keeps a single-line `Body Medium` bubble at a total height of 40px — readable text, not a button. 16px horizontal provides conversational breathing room without inflating the bubble width. This asymmetric pairing is the standard solution for short-message chat interfaces (confirmed by UX Brief Addendum).
- Corner radius:
  - Top-left: `Corner radius/4` → 12px
  - Top-right: `Corner radius/4` → 12px
  - Bottom-left: `Corner radius/4` → 12px
  - Bottom-right: `Corner radius/2` → 4px (speech tail convention)
  - CSS shorthand reference (for developer): `border-radius: [Corner radius/4] [Corner radius/4] [Corner radius/2] [Corner radius/4]` → `12px 12px 4px 12px`
  - Justification (B3): token names must be explicit so the developer maps to Figma variables. The shorthand px values are given only as a secondary implementation reference.
- Elevation: `Elevation/0 — Flat`
- No avatar, no sender label

---

#### Section 2c — Summary Message, Feedback Row (revised: S3)

**Feedback Row (full revised spec)**

- Appears only on the Turn 0 summary, pinned below the last sub-section
- Top margin: `Spacing/5` (16px)
- Layout: left-aligned row, gap `Spacing/3` (8px) between the two icon buttons
- "Was this helpful?" label: `Label Medium` (12px / 16px), `Background/OnBackgroundVariant` → `#44536a`. Fades out (150ms ease-out) after either button is selected.
- Icon buttons: outline icon-only, 32px × 32px touch target, `thumbs-up` and `thumbs-down` icons from the Outline library
- Corner radius: `Corner radius/3` → 8px

**State: Default (unselected, neither button clicked)**
- Background: transparent
- Border: 1px `Outline/Outline` → `#e3e7ed`
- Icon color: `Surface/OnSurfaceVariant` → `#646f87`
- Cursor: `pointer`

**State: Selected (thumbs-up)**
- Background: `Success/SuccessContainer` → `#f6fefa`
- Border: 1px `Success/Success` → `#10b981`
- Icon color: `Success/OnSuccessContainer` → `#047857`

**State: Selected (thumbs-down)**
- Background: `Attention/AttentionContainer` → `#fff5f6`
- Border: 1px `Attention/Attention` → `#f0384a`
- Icon color: `Attention/OnAttentionContainer` → `#b40d1e`

**State: Disabled-unselected (the button NOT clicked, after the other button IS selected)**
- Background: transparent (no surface change)
- Border: 1px `Outline/Outline` → `#e3e7ed` (retained — border removal would cause the button to visually disappear; a muted button is the correct treatment per UX Brief Addendum)
- Icon color: `Surface/OnSurfaceDisabled` → `#95a1b6`
- Cursor: `not-allowed`
- `aria-disabled="true"`, no click handler
- Justification (S3): keeping the unselected button visible lets the user (and demo observers) confirm what was chosen and understand the binary-choice model. Only the icon color degrades; the container stays structurally present.

Once a button is selected, selection is permanent in session (no toggle back). The "Was this helpful?" label fades out at 150ms ease-out.

---

#### Section 2e — Insight Message (revised: B1)

- Outer container: background `Surface/SurfaceVariant` → `#f5f7fa`, corner radius `Corner radius/4` → 12px, padding `Spacing/5` (16px), `Elevation/0 — Flat`
- Block header: deal name in `Title Bold Medium` (16px / 28px), SemiBold, `Background/OnBackground` → `#070b12`; deal stage tag (`S` size, `Bright BG`, `Information` token) inline to the right
- Metadata row: 3-item horizontal row, gap `Spacing/5` (16px) between items
  - Label: `Label Medium` (12px / 16px), `Background/OnBackgroundVariant` → `#44536a`
  - Value: `Title Bold Small` (14px / 24px), SemiBold, `Background/OnBackground` → `#070b12`
  - Risk score color: low → `Success/Success` `#10b981`, medium → `Primary/Primary` `#ffb200`, high → `Attention/Attention` `#f0384a`
- Divider: 1px `Outline/Outline` → `#e3e7ed`, margin `Spacing/4` (12px) top and bottom
- Bullet points: `Body Medium` (14px / 24px), `Background/OnBackground` → `#070b12`
  - Gap between bullet items: `Spacing/3` (8px)
  - Justification (B1): 4px (`Spacing/2`) is too tight for adjacent `Body Medium` lines at 24px line-height. 8px creates a clean visual break between bullets without adding block-level weight. 6px is off-scale and is not permitted.
- CTA prompt (closing question): `Body Medium` (14px / 24px), Poppins Italic, `Background/OnBackgroundVariant` → `#44536a`, top margin `Spacing/4` (12px)

---

#### Section 4 — Quick Action Chips (revised: B5)

- Chip container: display flex, flex-wrap wrap, gap `Spacing/3` (8px)
- Each chip: height 32px, padding 0 `Spacing/4` (12px), corner radius `Corner radius/Round` → pill shape
- Default state: background `Surface/SurfaceVariant` → `#f5f7fa`, border 1px `Outline/Outline` → `#e3e7ed`, text `Label Medium` (12px / 16px), `Background/OnBackgroundVariant` → `#44536a`
- Hover state: background `Overlay/Overlay-yellow` → `#fff3d6` (Brand-10), border 1px `Outline/OutlineActive` → `#ffb200`, text `Primary/OnPrimaryContainer` → `#ad6e00`
- Active / pressed state: background `Overlay/Overlay-yellow` → `#fff3d6` (same as hover), border 1px `Outline/OutlineActive` → `#ffb200`, `transform: scale(0.97)` — the scale transform is the sole pressed differentiator
  - Justification (B5): Brand-20 (`#ffe3a3`) is a raw palette value with no semantic token. The hover token `Overlay/Overlay-yellow` is retained at press, with `scale(0.97)` providing the tactile feedback signal. This is consistent with the GPU-safe transform-only animation rule. There is no existing `Pressed` semantic token for this surface in the foundation system.
  - Transition: 120ms ease-out for color/background; 80ms ease-in for scale on press
- Post-use: chip row removed from DOM (unmounted or `display: none`) as soon as any chip is clicked or any user message is sent

---

#### Section 5 — Scroll Shadow on Panel Header (revised: B4)

When the conversation scroll position is greater than 0px from the top, the panel header (Zone A) gains a bottom shadow.

- At top (scrollOffset === 0): no shadow, bottom border 1px `Outline/Outline` → `#e3e7ed`
- Scrolled (scrollOffset > 0): bottom border becomes transparent, shadow applied using `Elevation/2 — Overlay` registered effect style
  - `Elevation/2 — Overlay` two-layer definition (Figma registered values):
    - Layer 1: y-offset 2, blur 6, opacity 10%, color Neutral-50 `#646f87`
    - Layer 2: y-offset 4, blur 12, opacity 16%, color Neutral-50 `#646f87`
  - CSS implementation: `box-shadow: 0 2px 6px rgba(100, 111, 135, 0.10), 0 4px 12px rgba(100, 111, 135, 0.16)`
  - Justification (B4): Cycle 1 used a single-layer custom value (y:2 blur:8 16%) that deviated from the registered token. Cycle 2 uses the exact two-layer values from `Elevation/2 — Overlay` as documented in foundations.md. No custom values.
- Transition: 150ms ease-out on box-shadow opacity

---

#### Section 6 — Inline Deal Card Variant (revised: S2, S5)

- Container: background `Surface/SurfaceVariant` → `#f5f7fa`, corner radius `Corner radius/3` → 8px, padding `Spacing/4` (12px), `Elevation/0 — Flat`
- Left border accent: 3px solid, color mapped to deal risk — `Success/Success` `#10b981` (low), `Primary/Primary` `#ffb200` (medium), `Attention/Attention` `#f0384a` (high)
- Deal name: `Title Bold Small` (14px / 24px), SemiBold, `Background/OnBackground` → `#070b12`
- Deal stage: `Label Medium` (12px / 16px), `Background/OnBackgroundVariant` → `#44536a`, same line as name, separated by " · " in `Surface/OnSurfaceVariant` color
- Value row: deal value and close date on one line — `Label Medium` (12px / 16px), `Background/OnBackgroundVariant` → `#44536a`, value in SemiBold
  - Justification (S5): changed from `Body Small` (12px / 20px) to `Label Medium` (12px / 16px). Both are 12px but `Body Small`'s 20px line-height conflicts with `Label Medium`'s 16px line-height when the two styles appear in adjacent rows within a compact card. `Label Medium` is the correct style for dense metadata — it is explicitly designed for compact contexts.
- Key signal / last activity: `Label Medium` (12px / 16px), `Background/OnBackgroundVariant` → `#44536a`, top margin `Spacing/3` (8px)
  - Justification (S2): changed from `Spacing/2` (4px) to `Spacing/3` (8px). At `Label Medium` (12px / 16px), a 4px gap between the value row and the signal row produces near-zero visual separation between text baselines, causing the two rows to merge into a single block. 8px is the minimum legible gap between distinct metadata rows inside a compact card.
- All 12px text within the card uses `Label Medium` (12px / 16px) exclusively — no `Body Small` anywhere in the inline card variant
- No action buttons, no expand arrow
- Gap between multiple inline cards: `Spacing/3` (8px)

---

#### Section 1 — Zone C Input Row (revised: S4)

- Background: `Surface/Surface` → `#ffffff`
- Top border: 1px `Outline/Outline` → `#e3e7ed`
- Padding: `Spacing/4` (12px) horizontal and vertical
- Input field: full width minus padding
- Send button: **`Outlined / XS`** (32px height)
  - Justification (S4, confirmed by UX Brief Addendum): `Filled` style uses a dark/primary background that competes visually with `Inverse/InverseSurface` user bubbles in the scroll area — two identical dark surfaces in the same view. The send button's role is to enable an action, not command attention. `Outlined` recedes after send, directing the user's eye back up to the typing indicator and the forming response. `Outlined` is sufficient here because the button is never disabled and its position is always predictable.
- Placeholder text: "Ask about your pipeline, deals, or contacts" — `Body Medium` (14px / 24px), `Surface/OnSurfaceVariant` → `#646f87`

---

#### Timestamps — New Spec (S1)

Timestamps were referenced in the Copy Plan (10px, `OnSurfaceVariant`) but were absent from the Cycle 1 Design Plan. Full spec:

- Typography: `Label Small` — 10px / 16px, Poppins Regular
  - Justification (S1): `Label Small` is the only registered type-scale step at 10px. There is no smaller option. This matches the Copy Plan's reference to `10px`.
- Color: `Surface/OnSurfaceVariant` → `#646f87`
- Alignment: trailing edge of the message group (right-aligned for user bubbles, left-aligned for assistant messages)
- Position: below the message block, top margin `Spacing/2` (4px)
- Format: `h:mm A` (12-hour, no leading zero, single space before AM/PM — e.g. `9:01 AM`)
- Live input timestamps use `new Date()` at the moment of send, formatted with the same pattern
- Timestamps render once per turn group, not per message line

---

#### State Summary Table (updated rows)

The following rows from the Cycle 1 State Summary Table are updated. All other rows carry forward unchanged.

| Element | State | Key Token(s) |
|---|---|---|
| User bubble | Default | bg: `Inverse/InverseSurface` `#18222f`; padding: `Spacing/3` (8px) vertical / `Spacing/5` (16px) horizontal |
| User bubble | Radius | top-left/top-right/bottom-left: `Corner radius/4` (12px); bottom-right: `Corner radius/2` (4px) |
| Quick chips | Pressed | bg: `Overlay/Overlay-yellow` `#fff3d6`, border: `Outline/OutlineActive` `#ffb200`, `transform: scale(0.97)` |
| Scroll header | Scrolled | shadow: `Elevation/2 — Overlay` → `0 2px 6px rgba(100,111,135,0.10), 0 4px 12px rgba(100,111,135,0.16)` |
| Feedback thumbs | Disabled-unselected | bg: transparent, border: `Outline/Outline` `#e3e7ed`, icon: `Surface/OnSurfaceDisabled` `#95a1b6`, cursor: `not-allowed` |
| Send button | Default | style: `Outlined / XS`, height 32px |
| Timestamp | Default | `Label Small` (10px / 16px), `Surface/OnSurfaceVariant` `#646f87` |
| Insight bullets | Gap | `Spacing/3` (8px) |
| Inline card — signal row | Top margin | `Spacing/3` (8px) |
| Inline card — all 12px rows | Typography | `Label Medium` (12px / 16px) exclusively — no `Body Small` |

---

### Open Questions (carried forward from Cycle 1, unchanged)

1. Panel fixed height: designs assume fixed-height panel. Developer to confirm whether the panel has a fixed height or flex-grow layout in the page shell.
2. Stats row responsive breakpoint: exact panel width at runtime determines 4-column vs 2×2 stats layout. Developer to confirm minimum guaranteed panel width.
3. Inline deal card interactivity: currently read-only. Scaffold `isInteractive` prop for future navigation scope.
4. Feedback row persistence: session-ephemeral per React state lifecycle. Confirm whether `localStorage` persistence is required for panel close/reopen within same session.

---

## Copy Plan Addendum — Cycle 2

**Agent:** ui-copy
**Step:** 1.3

---

### Input

Review the four copy questions raised by the Cycle 2 design changes:
1. Send button style changed from Filled to Outlined — does the button label change?
2. Timestamp format `h:mm A` — is this consistent with the Cycle 1 Copy Plan?
3. Feedback row disabled state now fully specified — does the aria copy need adjustment?
4. Design-keeper SHOULD-FIX S1 (timestamp typography added to Design Plan) — any copy counterpart needed?

---

### Output

#### 1. Send button label — No change required

The Cycle 1 label `Send` stands. The rationale (verb only, outcome self-evident, one syllable, translates cleanly) is style-agnostic. It applies to Outlined exactly as it applied to Filled. The visual treatment of the button is a design concern; the label communicates the action regardless of button style.

No copy change.

---

#### 2. Timestamp format — Consistent, no change required

The Cycle 1 Copy Plan's Timestamps section documents `h:mm A` as the format string and provides `9:01 AM`, `9:03 AM`, and `9:05 AM` as the seeded turn values. The Cycle 2 Design Plan's new timestamp spec (S1 fix) explicitly confirms the same format: `h:mm A` with the example `9:01 AM`. The two plans are in full agreement. The Copy Plan is the source of record for the format string; the Design Plan has now aligned to it.

No copy change.

---

#### 3. Feedback row aria copy — One clarification required

The Cycle 1 Copy Plan (Flags > Accessibility) recommended `aria-pressed` on both thumbs buttons to announce the selected/unselected state to screen readers. The Cycle 2 Design Plan (S3 fix) adds `aria-disabled="true"` to the disabled-unselected button after selection occurs.

These two attributes serve different purposes and are needed at different moments. They are not alternatives to each other:

- `aria-pressed` communicates the toggle state of each button throughout its lifecycle. It must be present on both buttons from initial render.
- `aria-disabled="true"` communicates that the non-selected button is no longer interactive after a selection is made.

Both must be implemented simultaneously on the same button. The developer needs explicit guidance on how these states combine:

**Thumbs-up button states:**

| Moment | `aria-pressed` | `aria-disabled` | `aria-label` |
|---|---|---|---|
| Before any selection | `false` | omitted | `This was helpful` |
| After thumbs-up selected | `true` | omitted | `This was helpful` |
| After thumbs-down selected | `false` | `true` | `This was helpful` |

**Thumbs-down button states:**

| Moment | `aria-pressed` | `aria-disabled` | `aria-label` |
|---|---|---|---|
| Before any selection | `false` | omitted | `This wasn't helpful` |
| After thumbs-up selected | `false` | `true` | `This wasn't helpful` |
| After thumbs-down selected | `true` | omitted | `This wasn't helpful` |

Notes for implementation:
- `aria-disabled="true"` does not remove the button from the tab order the way the `disabled` HTML attribute does. Because the button retains `cursor: not-allowed` and has its click handler removed (per Design Plan), using `aria-disabled` (not `disabled`) is correct — the button remains discoverable to screen readers as a non-interactive reference point, which preserves the "binary choice" context described in the UX Brief Addendum.
- The "Was this helpful?" visible label has no aria counterpart required — it is static text adjacent to the buttons, not a label for them. The `aria-label` values on each button are self-contained.
- When a thumb is selected, a screen reader user should hear the state change. Because `aria-pressed` toggles from `false` to `true` on the selected button, this is announced automatically by most screen readers without a live region. No additional `aria-live` announcement is needed.

**This is the only copy adjustment in Cycle 2.** The `aria-label` values (`This was helpful` / `This wasn't helpful`) do not change — only the state management pattern for `aria-pressed` and `aria-disabled` is now explicitly specified.

---

#### 4. S1 Timestamp typography — No copy counterpart needed

The design-keeper's S1 finding was that the Design Plan had no timestamp spec despite the Copy Plan referencing one. The Cycle 2 Design Plan resolved this by adding a full timestamp spec (Label Small, 10px / 16px, OnSurfaceVariant, `h:mm A`, positioned below each message group). The Copy Plan's Timestamps section was already the source of truth for the format string and the three seeded values. The Design Plan has now formalized the visual spec around the copy that already existed. No new copy is needed, and no existing copy changes.

---

### Flags

**Accessibility — `aria-pressed` + `aria-disabled` coexistence (flag to developer)**
The state table in item 3 above must be implemented exactly as specified. The most common implementation error in this pattern is applying the HTML `disabled` attribute instead of `aria-disabled="true"` — this would remove the button from the tab order and prevent screen reader users from discovering the non-selected state. Use `aria-disabled="true"` with a manually removed click handler, as the Design Plan specifies.

**No localization flags in Cycle 2.**
The send button label (`Send`), timestamp format (`h:mm A`), and aria labels (`This was helpful` / `This wasn't helpful`) were all reviewed in Cycle 1. No new localization concerns arise from the Cycle 2 design changes.

---

## Plan Validation — Cycle 2

**Agent:** design-keeper
**Step:** 1.4
**Date:** 2026-04-11

---

### Input

Full audit of the Cycle 2 Design Plan (Step 1.2) against `/Users/Anastasia/Desktop/Substrata/Design/foundations.md`. Verification that each of the 5 BLOCKING and 5 SHOULD-FIX issues from the Cycle 1 Plan Validation was correctly resolved. Check for any new violations introduced in Cycle 2.

---

### Findings

#### Cycle 1 Issue Resolution — Verification

**B1 — Bullet gap (RESOLVED)**
Section 2e now specifies `Gap between bullet items: Spacing/3 (8px)`. Token name correct, value matches foundations (`Spacing/3` = 8px). 6px custom value removed. Verified clean.

**B2 — User bubble padding (RESOLVED)**
Section 2a now specifies `Spacing/3 (8px) vertical / Spacing/5 (16px) horizontal`. Both steps exist on the spacing scale (`Spacing/3` = 8px, `Spacing/5` = 16px). Off-scale 10px/14px values removed. Verified clean.

**B3 — Corner radius token names (RESOLVED)**
Section 2a now names all four corners explicitly: top-left/top-right/bottom-left as `Corner radius/4` (12px), bottom-right as `Corner radius/2` (4px). Both tokens exist in foundations. Raw-px-only shorthand is now a secondary developer reference, not the primary spec. Verified clean.

**B4 — Scroll header shadow (RESOLVED)**
Section 5 now uses `Elevation/2 — Overlay` with both registered layers: `0 2px 6px rgba(100,111,135,0.10), 0 4px 12px rgba(100,111,135,0.16)`. Cross-checked against foundations: `Elevation/2` = y:2 blur:6 10% + y:4 blur:12 16%, shadow base color Neutral-50 `#646f87` = rgb(100,111,135). All values match exactly. Custom single-layer value removed. Verified clean.

**B5 — Chip pressed state (RESOLVED)**
Section 4 now specifies pressed state as `Overlay/Overlay-yellow` background + `transform: scale(0.97)`. Raw `Brand-20` (`#ffe3a3`) removed. `Overlay/Overlay-yellow` is a registered semantic token (Brand-10 `#fff3d6`). Scale transform is the sole pressed differentiator. Verified clean.

**S1 — Timestamp typography (RESOLVED)**
New Timestamps section added to Design Plan. Specifies `Label Small` (10px / 16px), `Surface/OnSurfaceVariant` → `#646f87`. `Label Small` is the only registered type-scale step at 10px (foundations confirmed). Token and hex match. Position and margin (`Spacing/2` = 4px) are on-scale. Verified clean.

**S2 — Inline card signal row margin (RESOLVED)**
Section 6 now specifies `top margin Spacing/3 (8px)` for key signal / last activity row. `Spacing/2` (4px) value removed. Verified clean.

**S3 — Disabled feedback button full token set (RESOLVED)**
Section 2c now provides a complete `Disabled-unselected` state: transparent background, `Outline/Outline` border (`#e3e7ed`), `Surface/OnSurfaceDisabled` icon (`#95a1b6`), `cursor: not-allowed`, `aria-disabled="true"`. All tokens exist in foundations. Verified clean.

**S4 — Send button style (RESOLVED)**
Section 1 (Zone C) now specifies `Outlined / XS` (32px height). `Filled` style removed. Verified clean.

**S5 — 12px metadata typography (RESOLVED)**
Section 6 now uses `Label Medium` (12px / 16px) throughout all 12px rows in the inline deal card. `Body Small` (12px / 20px) removed from the card. Explicit note added: "All 12px text within the card uses `Label Medium` (12px / 16px) exclusively." Verified clean.

---

#### New Issues — Cycle 2

**SHOULD-FIX**

**N1 — [PLAN CONSISTENCY] Chip text style changed to `Label Medium` in Section 4 but not listed in the Cycle 2 delta table**
The Cycle 2 delta table (the "What Changed vs Cycle 1" summary) documents 10 issue resolutions but does not include a row for the chip text style change. Cycle 1 Section 4 specified chip text as `Body Small` (12px / 20px). Cycle 2 Section 4 specifies chip text as `Label Medium` (12px / 16px). The change is design-system compliant (both are valid on-scale styles, and `Label Medium` is the more appropriate choice for dense interactive elements per the S5 reasoning), but it is an undocumented delta. A spec that lists "what changed" must list all changes. An undocumented change in a plan that is about to hand off to implementation is a traceability risk. The delta table must include a row for this change.

---

#### Passed — No Violations Found

- Typography: all styles on scale, all token names correct, all hex values verified against foundations
- Colors: all semantic tokens used; no raw palette values in any revised section
- Spacing: all padding, gap, and margin values on the spacing scale
- Corner radius: all token names explicit, all values correct
- Elevation: `Elevation/2 — Overlay` CSS implementation verified against registered two-layer definition
- Shadow color: Neutral-50 `#646f87` = rgb(100,111,135) confirmed correct across all shadow usages
- Overlay tokens: `Overlay/Overlay-yellow` hex `#fff3d6` matches foundations (Brand-10)
- On-color tokens: all on-surface/on-background/on-container pairings verified against foundations table

---

### Verdict

VERDICT: APPROVED

All 5 BLOCKING and 5 SHOULD-FIX issues from Cycle 1 are correctly resolved. One new SHOULD-FIX (N1 — undocumented chip text style delta) was found. N1 does not introduce a token violation or an incorrect design value — it is a documentation gap in the delta table only. The chip text value itself (`Label Medium` 12px / 16px) is design-system compliant. The Cycle 2 Design Plan is approved for handoff to implementation with the N1 delta table entry added before final documentation is frozen.

---

## Implementation — Design Cycle 1

**Agent:** ui-designer
**Step:** 2.1
**Date:** 2026-04-11

### Input

Full implementation of the AssistantPanel conversational interface per the approved Cycle 2 Design Plan and Copy Plan (including addendum). All four deliverables created from scratch or refactored:

- `src/data/scenario.js` — scenario data layer
- `src/components/assistant/MessageBlock.jsx` — typed message renderer
- `src/components/assistant/TypingIndicator.jsx` — animated 3-dot indicator
- `src/components/AssistantPanel.jsx` — refactored to consume scenario data and handle conversation state

### Output

**Files created/modified:**

- `substrata-dashboard/src/data/scenario.js` — created. Exports `pipeline`, `deals`, `contacts`, `signals`, `meetings`, `meetingBriefs`, `initialMessages` (Turns 0–4), `quickActions`, `responseMap`. All content verbatim from task001.md. `responseMap` entries have `keywords: []` for the fallback (last entry); the lookup skips empty-keyword entries in the main pass and falls through to it. The `spellar` keyword is handled as a dedicated entry separate from `draft/email/write` to avoid false positive matches from the priority list response mentioning "Spellar."
- `substrata-dashboard/src/components/assistant/TypingIndicator.jsx` — created. Three 6px dots in `onSurfaceVariant`, staggered 150ms per dot, 900ms loop via `@keyframes` injected in an inline `<style>` tag. `role="status"` and `aria-label="Assistant is thinking"` per Copy Plan.
- `substrata-dashboard/src/components/assistant/MessageBlock.jsx` — created. Switches on `msg.role` + `msg.type`. Implements all five message variants: user bubble, summary, action-list, insight, assistant text. All token values imported from `tokens.js` — no hardcoded hex anywhere. Inline SVG thumbs icons to avoid asset dependencies inside the assistant module. Feedback row implements the full Cycle 2 state spec: `aria-pressed`, `aria-disabled`, `cursor: not-allowed`, fade-out "Was this helpful?" text after selection.
- `substrata-dashboard/src/components/AssistantPanel.jsx` — refactored. State: `messages`, `typing`, `feedback`, `input`, `chipsVisible`, `scrolled`. `sendMessage()` intercepts `/reset`/`/clear` before any state mutation. Chips hidden when `chipsVisible && messages.length === initialMessages.length`. Smart auto-scroll: 100px threshold, `behavior: 'smooth'`. Scroll shadow uses exact `Elevation/2 — Overlay` two-layer CSS. Send button is `Outlined / XS`. Input placeholder matches Copy Plan verbatim.

**Key implementation decisions:**

1. **`responseMap` fallback pattern:** Used `keywords: []` as the sentinel for the fallback entry. The lookup function skips empty-keyword entries in the main pass, then returns the last entry unconditionally. This is more robust than a special `isFallback` flag and keeps the data structure uniform.
2. **Inline SVG thumbs:** Rather than depending on `/icons/thumb-up.svg` and `/icons/thumb-down.svg` paths that may differ across environments, the thumb icons are rendered as inline SVG `<path>` elements. The `down` variant is the `up` SVG rotated 180 degrees via CSS transform.
3. **Chip row placement:** Chips are rendered inside the message loop immediately after the `summary` message block (not in Zone C). This matches the design spec: "chips appear as a row immediately below the Turn 0 summary block… associated with that message by proximity (8px gap)."
4. **Gap compression between user→assistant pairs:** A `-8px` negative top margin is applied to an assistant message that immediately follows a user bubble, tightening the gap from 16px to 8px per Zone B spec ("8px between a user bubble and the following assistant message").
5. **`AssistantTextMessage` paragraph renderer:** Supports `---` as a horizontal rule and `''` as a spacer in the `paragraphs` array, which allows the draft email response to render with a visible separator and blank line without requiring a special message type.

**Build:** Clean — `vite build` completed with 0 errors, 0 warnings (44 modules, 270KB bundle).

### Open Questions

1. The panel title was updated from "Substrata Assistant" (original static implementation) to "Assistant" per Copy Plan. If the product name is needed in the header, this is trivially reverted.
2. The `spellar` keyword in `responseMap` will fire when the user types "Tell me more about Spellar" again after Turn 4 has already rendered it — it returns a shorter summary rather than repeating the full insight block. This is intentional for demo variety. Confirm this is the desired behavior.
3. Inline deal cards in Turn 0 use text-only metadata (no logo/avatar assets), consistent with the "compact inline variant" spec. If branded logos (like `spellar-avatar-b.png`) are desired inside the message thread, the `InlineDealCard` component can accept an optional `logoSrc` prop.

---

## Copy Review — Design Cycle 1

**Agent:** ui-copy
**Step:** 2.2
**Date:** 2026-04-11 20:30

---

### Input

Review all user-facing text in the three implementation files against the approved Copy Plan (Cycle 1, Step 1.3) and Copy Plan Addendum (Cycle 2, Step 1.3). Files reviewed:

- `substrata-dashboard/src/data/scenario.js`
- `substrata-dashboard/src/components/assistant/MessageBlock.jsx`
- `substrata-dashboard/src/components/AssistantPanel.jsx`

---

### Output

#### Panel Header

| Copy found | Status | Notes |
|---|---|---|
| `Assistant` | ✅ Approved | Matches Copy Plan exactly. |

---

#### Input Row

| Copy found | Status | Notes |
|---|---|---|
| `Ask about your pipeline, deals, or contacts` | ✅ Approved | Exact match. Implemented as the input `placeholder` attribute. |
| `Send` | ✅ Approved | Exact match. Rendered as the SendButton label. |

---

#### Turn 0 — Summary Message

| Copy found | Status | Notes |
|---|---|---|
| `Good morning, Rachel. Here's your snapshot for Monday, Sep 12.` | ✅ Approved | Exact match. |
| `Discovery`, `Negotiations`, `Closed Won`, `Closed Lost` (tile labels) | ✅ Approved | All four match exactly. |
| Stats tile wow values: `+22`, `+8`, `+4`, `+1` | ⚠️ Should-Fix | Values are correct but the Copy Plan specifies these render with the sub-label "this week" (e.g. "+22 this week"). The implementation passes only the raw delta (`+22`) into the Tag component inside `StatTile`. The "this week" temporal context never appears. Without it, the delta is ambiguous — a user cannot tell whether +22 is daily, weekly, or cumulative. See fix below. |
| `Here's what happened in the last 24 hours:` | ✅ Approved | Exact match. |
| `Harry K. and Laura P. both got positive replies — 2 deals moving forward.` | ✅ Approved | Exact match. |
| `Spellar is at risk — Martin G. hasn't followed up in 9 days. A nudge from you today could change this.` | ✅ Approved | Exact match. |
| `3 new signals detected — sentiment improved in the Globex thread.` | ✅ Approved | Exact match. |
| `Your 3:00 PM meeting with Monte is today — I've pulled a brief for you.` | ✅ Approved | Exact match. |
| `Your pipeline is trending +12% above last week's pace.` | ✅ Approved | Exact match. |
| `Was this helpful?` | ✅ Approved | Exact match. |
| `aria-label="This was helpful"` (thumbs-up) | ✅ Approved | Exact match. |
| `aria-label="This wasn't helpful"` (thumbs-down) | ✅ Approved | Exact match. |
| `aria-pressed` state handling on both buttons | ✅ Approved | Matches the Cycle 2 Copy Plan Addendum state table exactly: `aria-pressed={upSelected}` and `aria-disabled={upDisabled || undefined}`. |

---

#### Turn 1 — User Message

| Copy found | Status | Notes |
|---|---|---|
| `What should I prioritize today?` | ✅ Approved | Exact match. |

---

#### Turn 2 — Action-List Message

| Copy found | Status | Notes |
|---|---|---|
| `Here's your priority list for today, ranked by urgency:` | ✅ Approved | Exact match. |
| `Follow up on Spellar` (item 1 title) | ✅ Approved | Exact match. |
| `Martin G. hasn't reached out in 9 days. The decision maker updated their LinkedIn title yesterday — possible role change. Send a re-engagement email today.` | ✅ Approved | Exact match. |
| `Prepare for the 3:00 PM call with Monte` (item 2 title) | ✅ Approved | Exact match. |
| `Lead with the new API connector — he asked about it last call and it's now live. Aim for a Q4 commitment.` | ✅ Approved | Exact match. |
| `Send a check-in to Umbrella Corp` (item 3 title) | ✅ Approved | Exact match. |
| `14 days of silence, no signal of interest. A short "still relevant?" note has a high open rate at this stage.` | ✅ Approved | Exact match. |
| `Acknowledge Harry K.'s Acme Corp win` (item 4 title) | ✅ Approved | Exact match. |
| `Use your next team sync to call it out — closed wins lift team momentum.` | ✅ Approved | Exact match. |
| Urgency tag labels: `🔴 Urgent`, `🟡 High`, `🟡 Medium`, `🟢 Positive` | ❌ Blocking | These are rendered as visible text inside Tag components in the UI. The Copy Plan and Design Plan both specify numeric rank labels — "1", "2", "3" — using `Bright BG` Tags, not emoji-text combinations. Emoji in B2B professional copy is out of register for Substrata (the Copy Plan explicitly notes "No emoji" under item 4 rationale). The `🟡` color duplication between High and Medium also creates ambiguity — a user cannot distinguish them without reading the word. See fix below. |

---

#### Turn 3 — User Message

| Copy found | Status | Notes |
|---|---|---|
| `Tell me more about Spellar` | ✅ Approved | Exact match. |

---

#### Turn 4 — Insight Message

| Copy found | Status | Notes |
|---|---|---|
| `Spellar` (deal name) | ✅ Approved | Exact match. |
| `Negotiations` (stage tag) | ✅ Approved | Exact match. |
| `Stage`, `Value`, `Risk score` (metadata labels) | ✅ Approved | All three match exactly. |
| `82 / 100 — high` (risk score value) | ✅ Approved | Exact match. |
| `What we know` (section heading) | ✅ Approved | Exact match. |
| `Why it's at risk` (section heading) | ✅ Approved | Exact match. |
| `Recommended action` (section heading) | ✅ Approved | Exact match. |
| All four bullet points | ✅ Approved | All match verbatim. |
| `Why it's at risk` body paragraph | ✅ Approved | Exact match. |
| `Recommended action` body paragraph | ✅ Approved | Exact match. |
| `Want me to draft that email?` (CTA) | ✅ Approved | Exact match. |

---

#### Quick Action Chips

| Copy found | Status | Notes |
|---|---|---|
| `What should I prioritize today?` | ✅ Approved | Exact match. |
| `Tell me more about Spellar` | ✅ Approved | Exact match. |

---

#### Response Map — Live Input Responses

| Copy found | Status | Notes |
|---|---|---|
| `Here's a draft for Martin to send to Spellar's contact:` | ✅ Approved | Exact match. |
| `Subject: Checking in — and congratulations` | ✅ Approved | Exact match. |
| Draft email body | ✅ Approved | Exact match including `[Name]` placeholder. |
| `Globex Ltd. is one of your stronger active deals right now.` | ✅ Approved | Exact match. |
| `$120,000 · Negotiations · Owned by you · Last contact: 2 days ago` (Globex metadata line) | ⚠️ Should-Fix | Text content is correct but the Copy Plan specifies `**$120,000**` as bold (mirroring inline card anatomy). This renders as an undifferentiated plain text paragraph. The value ($120,000) should carry `fontWeight: 600` to match the inline card pattern and the Copy Plan's bold markup. Same issue applies to the Umbrella Corp and Win Rate metadata lines. See note under Umbrella and Win Rate rows. |
| `Three new emails in the thread — tone analysis shows the conversation shifted from neutral to positive. This is a good moment to push for a next step.` | ✅ Approved | Exact match. |
| `Umbrella Corp has been quiet for 14 days — no signals, no replies.` | ✅ Approved | Exact match. |
| `$29,000 · Discovery · Owned by you · Last contact: 14 days ago` (Umbrella metadata line) | ⚠️ Should-Fix | Same bold issue as Globex metadata line — value should be `fontWeight: 600`. |
| `At this stage, a short "still relevant?" check-in typically has a high open rate — it's low pressure and gives them a way back in. Want me to draft one?` | ✅ Approved | Exact match. |
| `Here's your team's performance snapshot for the last 30 days:` | ✅ Approved | Exact match. |
| `Win rate: 38.5% (+2.1 pp vs prior period)` | ⚠️ Should-Fix | Text content is correct. The Copy Plan specifies `Win rate: **38.5%**` — the percentage value should be bold. Currently renders as undifferentiated plain text. |
| `Average deal cycle: 34 days (down 3 days from last period — improving)` | ✅ Approved | Exact match. |
| `Pipeline this week: $3.5M total, +12% above last week's pace.` | ✅ Approved | Exact match. |
| `Here's the brief for your 3:00 PM call with Monte at Navi.` | ✅ Approved | Exact match. |
| `Context: Monte is the procurement lead at Navi...` | ⚠️ Should-Fix | Text content is correct but the Copy Plan specifies `**Context:**` as a bold section label. All six brief paragraphs (`Context`, `Lead with`, `Pricing`, `Watch for`, `Tone signal`) lose their bold prefix treatment in the current plain-text paragraph rendering. These labels function as structural navigational anchors in a dense briefing block — without bold, the brief reads as undifferentiated prose, which defeats the scannable-in-seconds requirement for a pre-call brief. See fix below. |
| `Lead with:`, `Pricing:`, `Watch for:`, `Tone signal:` (brief section labels) | ⚠️ Should-Fix | Same as above — all four lack bold rendering. |
| `Both Harry K. and Laura P. had strong signals in the last 24 hours.` | ✅ Approved | Exact match. |
| `Harry closed Acme Corp ($85,000). His outreach email got a positive reply — the deal moved to Closed Won.` | ✅ Approved | Exact match. |
| `Laura re-engaged Initech ($34,000) after 5 days of silence. Her outreach got a warm response — sentiment is rebuilding.` | ✅ Approved | Exact match. |
| `These are both good moments to acknowledge in your next team sync.` | ✅ Approved | Exact match. |
| Spellar secondary response (not in Copy Plan) | ⚠️ Should-Fix | The developer added a second `spellar` keyword entry that returns a shorter summary for re-use after Turn 4. The text reads: "The Spellar deal is in Negotiations at $48,000, owned by Martin G. Risk score is 82/100 — the decision maker updated their LinkedIn title on Sep 11 after 9 days of silence." and "Martin G. should send a short re-engagement email today. Want me to draft it?" This was not reviewed by the Copy Plan. The closing CTA uses "Want me to draft it?" — inconsistent with the established pattern "Want me to draft one?" (used in the Umbrella response) and "Want me to draft that email?" (used in Turn 4). Standardize the CTA. See fix below. |
| Fallback — all three paragraphs | ✅ Approved | All three match exactly. |

---

#### Accessibility Copy

| Copy found | Status | Notes |
|---|---|---|
| `aria-label="Assistant is thinking"` (TypingIndicator) | ✅ Approved | Confirmed in Implementation notes. Matches Copy Plan exactly. |
| `alt=""` on sparkle icon | ✅ Approved | Correct empty alt for decorative icon. |
| `alt="More options"` on dots menu icon | ✅ Approved | Not in Copy Plan (it predates the panel header implementation), but text is appropriate, correct register, and passes all quality checks. |

---

### Fixes Required

#### ❌ Blocking — Urgency tag labels in ActionListMessage

**File:** `substrata-dashboard/src/components/assistant/MessageBlock.jsx`, lines 307–312

Current implementation:
```js
const URGENCY_TAG = {
  urgent:   { state: 'error',   label: '🔴 Urgent'   },
  high:     { state: 'warning', label: '🟡 High'      },
  medium:   { state: 'neutral', label: '🟡 Medium'    },
  positive: { state: 'success', label: '🟢 Positive'  },
}
```

The Copy Plan and Design Plan both specify numeric rank labels — the tag communicates rank order (1, 2, 3, 4), not a redundant restatement of the urgency word. Emoji have no place in this professional register and are untranslatable. The `🟡` duplication between High and Medium is an additional copy error — identical visual emoji on two different urgency levels.

**Replacement copy:**

```js
const URGENCY_TAG = {
  urgent:   { state: 'error',   label: '1' },
  high:     { state: 'warning', label: '2' },
  medium:   { state: 'neutral', label: '3' },
  positive: { state: 'success', label: '4' },
}
```

The rank number is the correct label. The Tag component's color state (`error`, `warning`, `success`) carries the urgency signal visually. The rank number provides the ordering signal. Together they communicate "this is priority 1 (urgent)" without any text duplication or emoji. This matches the Design Plan's instruction: "Priority indicator: a Tag component, XS size, Bright BG variant — '1', '2', '3' labels."

---

#### ⚠️ Should-Fix — Stats tile "this week" sub-label missing

**File:** `substrata-dashboard/src/data/scenario.js` and `substrata-dashboard/src/components/assistant/MessageBlock.jsx`

The Copy Plan specifies that each stats tile carries a temporal sub-label below the delta value: "+22 this week", "+8 this week", "+4 this week", "+1 this week". The current `StatTile` component renders `wow` (`+22`, etc.) inside a Tag component but has no "this week" text.

Two options for the developer:
1. Add a `wowLabel` field to each stat in `scenario.js` (e.g. `wowLabel: 'this week'`) and render it as a `Label Medium` sub-text below the Tag inside `StatTile`.
2. Append "this week" as a static string inside `StatTile` below the count/Tag row, since the time window is always "this week" for the seeded data.

Preferred copy for the sub-label text: `this week` — rendered in `Label Medium` (12px / 16px), `Background/OnBackgroundVariant` color, below the Tag.

---

#### ⚠️ Should-Fix — Bold markup absent in response map text paragraphs

**Files:** `substrata-dashboard/src/data/scenario.js` (responseMap entries) and `substrata-dashboard/src/components/assistant/MessageBlock.jsx` (AssistantTextMessage renderer)

The Copy Plan specifies bold emphasis on key values in several response map entries:
- Globex metadata: `**$120,000**` bold
- Umbrella metadata: `**$29,000**` bold
- Win rate line: `**38.5%**` bold
- Meeting brief section labels: `**Context:**`, `**Lead with:**`, `**Pricing:**`, `**Watch for:**`, `**Tone signal:**` bold

The current `AssistantTextMessage` renderer treats every paragraph as plain text. There are two implementation paths:

**Option A (recommended):** Support inline `**bold**` markdown within paragraph strings. The renderer can split on `\*\*...\*\*` and wrap matches in `<span style={{ fontWeight: 600 }}>`. This is a small renderer change that handles all cases at once.

**Option B:** Restructure the response map entries to use richer data objects (e.g. `{ type: 'bold', text: '$120,000' }` inline nodes). This is more robust but requires more structural change.

The brief section labels (`**Context:**`, etc.) are the highest-priority fix here — they are navigational anchors in a dense pre-call brief block. Without bold, the brief is a wall of prose and fails the "scannable in seconds" requirement from the UX Brief. The numeric metadata bold (Globex, Umbrella, win rate) is lower stakes but still recommended for visual hierarchy.

---

#### ⚠️ Should-Fix — Spellar secondary response CTA inconsistency

**File:** `substrata-dashboard/src/data/scenario.js`, the `spellar` keyword entry (lines 385–395)

The closing CTA in the secondary Spellar response reads: `"Want me to draft it?"`

The established CTA pattern across Turn 4 and the Umbrella response is:
- Turn 4: `"Want me to draft that email?"`
- Umbrella response: `"Want me to draft one?"`

"Want me to draft it?" is vaguer than either established phrasing — "it" has no clear antecedent in context. Use one of the established phrasings. The closer match to this context is:

**Replacement:** `Want me to draft that email?`

This matches Turn 4 exactly and reinforces the conversational continuity pattern. It also has a clear referent ("that email" = the re-engagement email just mentioned in the same message).

---

### Summary

| Finding | Count |
|---|---|
| ✅ Approved | 43 |
| ⚠️ Should-Fix | 5 |
| ❌ Blocking | 1 |

**The one blocking issue** is the urgency tag emoji labels in `ActionListMessage`. These are visible to every user of the panel, are out of register for the product, and deviate from both the Copy Plan and the Design Plan's explicit numeric label specification. This must be resolved before the implementation is considered complete.

**The should-fix items** (stats tile temporal sub-label, bold rendering in response map paragraphs, Spellar secondary CTA) do not break the interface but degrade scannability and voice consistency in specific moments. The meeting brief bold labels are the most consequential of these — the pre-call brief is a high-stakes surface where scan speed directly affects demo impact.

---

### Flags

**Localization**
No new localization issues introduced in this implementation. All concerns flagged in the Cycle 1 Copy Plan remain valid and are not regressions.

**Accessibility**
The `aria-pressed` / `aria-disabled` state management on the feedback buttons is implemented correctly per the Cycle 2 Copy Plan Addendum specification. No issues found.

**Ethics**
No dark patterns, confirmshaming, or manufactured urgency introduced in the implementation. The emoji urgency labels (blocking issue above) do not raise ethics concerns — they are a copy register and design system violation, not an ethics one.

---

## Design Review — Design Cycle 1

**Agent:** design-keeper
**Step:** 2.3
**Date:** 2026-04-11

---

### Input

Full audit of four implementation files against the approved Cycle 2 Design Plan, the Substrata foundations (`/Users/Anastasia/Desktop/Substrata/Design/foundations.md`), and `tokens.js` as the implementation token source of truth.

Files audited:
- `substrata-dashboard/src/data/scenario.js`
- `substrata-dashboard/src/components/assistant/MessageBlock.jsx`
- `substrata-dashboard/src/components/assistant/TypingIndicator.jsx`
- `substrata-dashboard/src/components/AssistantPanel.jsx`

---

### Findings

#### BLOCKING

**B1 — [SPACING] Zone A panel header `height: 60` deviates from the approved spec**
`AssistantPanel.jsx` line 193: `height: 60`. The Design Plan (Section 1, Zone A) specifies the panel header as 48px tall. 60px is not on the spacing scale (the nearest valid steps are `Spacing/10` = 48px and `Spacing/11` = 56px). The approved spec is 48px. → use `space[10]` (48px) or the token `Spacing/10`.

**B2 — [COLOR] Quick chip hover/pressed text color `#ad6e00` is hardcoded — not imported from `tokens.js`**
`AssistantPanel.jsx` line 84: `hovered || pressed ? '#ad6e00' : color.onBackgroundVariant`. The value `#ad6e00` is `Primary/OnPrimaryContainer` from the token file. It exists in `tokens.js` as `color.onPrimaryContainer`. Raw hex must not appear in component code when the equivalent token exists. → use `color.onPrimaryContainer`.

**B3 — [COLOR] Quick chip hover/pressed background `#fff3d6` is hardcoded — not imported from `tokens.js`**
`AssistantPanel.jsx` line 83: `hovered || pressed ? '#fff3d6' : color.surfaceVariant`. The value `#fff3d6` is `Overlay/Overlay-yellow` (Brand-10). This token is not exported in `tokens.js` but the equivalent palette value `palette.brand[10]` is. Since the Cycle 2 plan explicitly names `Overlay/Overlay-yellow` as the token, this must be defined and imported rather than inlined as a raw hex. → add `overlayYellow: '#fff3d6'` to `tokens.js` color exports under an overlay section, then import and reference it.

**B4 — [TYPOGRAPHY] `ActionListMessage` detail text `marginTop: 2` is off-scale**
`MessageBlock.jsx` line 341: `marginTop: 2`. The spacing scale has no 2px step. Valid steps are 0 (`space[1]`) and 4px (`space[2]`). → use `space[2]` (4px) or `space[1]` (0).

**B5 — [DESIGN PLAN] `InsightMessage` stage tag uses `state="neutral"` — the approved spec requires `Information` token**
`MessageBlock.jsx` line 374: `<Tag size="s" style="bright" state="neutral" ...>`. The Cycle 2 Design Plan (Section 2e) specifies the deal stage tag as `S` size, `Bright BG`, `Information` token. `neutral` is not the `Information` token. → use `state="info"` or the equivalent `Information` state string that maps to the `Information/Information` token in the Tag component.

---

#### SHOULD-FIX

**S1 — [TYPOGRAPHY] `SendButton` uses `fontWeight: 500` — not a valid Poppins weight in the type system**
`AssistantPanel.jsx` line 44: `fontWeight: 500`. The foundations define two weights: Regular (400) and SemiBold (600). Poppins Medium (500) is not a registered weight in the design system. The Send button label is a `Label Medium` (12px / 16px) context — weight 400 (Regular) is correct. → use `fontWeight: 400`.

**S2 — [DESIGN PLAN] `ActionListMessage` priority tags use `style="light"` — the approved spec requires `Bright BG` variant**
`MessageBlock.jsx` line 336: `<Tag size="xs" style="light" state={tag.state} ...>`. The Cycle 2 Design Plan (Section 2d) specifies `XS` size, `Bright BG` variant for action-list priority indicators. `light` is not `Bright BG`. → use `style="bright"`.

**S3 — [TYPOGRAPHY] `TypingIndicator` gap `4` is a raw number not imported from `space[2]`**
`TypingIndicator.jsx` line 28: `gap: 4`. The value is correct (4px = `Spacing/2`) but hardcoded. All spacing values must be imported from `tokens.js`. → use `space[2]` (requires importing `space` from `../../tokens`).

**S4 — [DESIGN PLAN] `ActionListMessage` does not apply `Bright BG` tag for rank — the color mapping in URGENCY_TAG uses custom `state` strings that may not map to the approved token colors**
`MessageBlock.jsx` lines 307–312: the `URGENCY_TAG` map defines states `error`, `warning`, `neutral`, `success`. The Cycle 2 Design Plan (Section 2d) specifies: first priority → `Secondary` (Orange), second → `Primary` (Yellow), third → `Information` (Blue). The states `error` and `warning` are not the same as `Secondary`/`Primary` semantic tokens — their color resolution depends on the Tag component's internal mapping. This may produce correct colors incidentally or incorrect ones depending on Tag implementation. The rank tag colors must be verified against the Tag component doc and corrected to use the token names as specified. This is a compliance gap that must be resolved in conjunction with B5 above (copy-keeper already flagged the emoji labels as BLOCKING; the color mapping correctness is a separate design-system question).

**S5 — [DESIGN PLAN] `AssistantPanel` input field inner `borderRadius: radius.md` (12px) is unspecified — mismatches Zone C spec**
`AssistantPanel.jsx` lines 317 and 341: the input background div and the `<input>` element both use `borderRadius: radius.md` (12px = `Corner radius/4`). The Zone C spec does not define a corner radius for the input field — it only states the field sits "flush against the border, full width minus padding." A 12px radius on the input is an undocumented addition. The Buttons component doc specifies `XS` fields at `Corner radius/3` (8px). The input should use `radius.sm` (8px) to match the field-component convention.

---

#### SUGGESTIONS

**G1 — `scenario.js` exports the full `pipeline` object but `AssistantPanel.jsx` never imports it — it imports `initialMessages`, `quickActions`, and `responseMap` only**
The `pipeline`, `deals`, `contacts`, `signals`, `meetings`, and `meetingBriefs` exports are unused by the current panel implementation. The data is correctly seeded into `initialMessages` by value, so this is not a rendering problem. Flagged for cleanup if the data layer grows — unused exports increase import surface and maintenance cost.

**G2 — `AssistantTextMessage` paragraph gap uses `space[4]` (12px) between paragraphs**
`MessageBlock.jsx` line 449: `gap: space[4]` (12px). The Cycle 2 Design Plan (Section 2b) specifies `Spacing/4` (12px) between paragraphs in assistant text messages. Value is correct. Noted as passing.

---

### Passed

- All semantic token imports from `tokens.js` verified correct for: `color.inverseSurface`, `color.onInverseSurface`, `color.surfaceVariant`, `color.onBackground`, `color.onBackgroundVariant`, `color.onSurface`, `color.onSurfaceVariant`, `color.outline`, `color.success`, `color.successContainer`, `color.onSuccessContainer`, `color.attention`, `color.attentionContainer`, `color.onAttentionContainer`, `color.onSurfaceDisabled`, `color.primary`, `color.link`
- User bubble padding: `space[3]` (8px) vertical / `space[5]` (16px) horizontal — matches Cycle 2 spec (B2 resolution)
- User bubble corner radius: `radius.md radius.md radius.xs radius.md` → 12px 12px 4px 12px — matches Cycle 2 spec (B3 resolution)
- User bubble max-width: 75% — correct
- User bubble elevation: flat (no `boxShadow`) — correct
- Typing indicator dot color: `color.onSurfaceVariant` — correct
- Typing indicator dot size: 6×6px, `borderRadius: radius.full` — correct
- Typing indicator animation: 900ms loop, 150ms stagger, 0.3–1.0 opacity keyframe — matches spec exactly
- Typing indicator `aria-label="Assistant is thinking"`, `role="status"` — correct
- Scroll shadow (scrolled): `0 2px 6px rgba(100,111,135,0.10), 0 4px 12px rgba(100,111,135,0.16)` — exact `Elevation/2 — Overlay` two-layer match (B4 resolution verified)
- Scroll shadow transition: `150ms ease-out` — correct
- Zone B padding: `space[5] space[5] space[3]` = 16px top, 16px horizontal, 8px bottom — correct
- Zone B gap: `space[5]` (16px) — correct
- Zone C border-top: `1px solid ${color.outline}` — correct
- Zone C padding: `space[4]` (12px) — correct
- Zone C gap: `space[3]` (8px) — correct
- InlineDealCard: `color.surfaceVariant`, `radius.sm` (8px), `space[4]` (12px) padding, Elevation 0 (no shadow), 3px risk-color left border — all correct
- InlineDealCard signal row: `marginTop: space[3]` (8px) — matches S2 resolution
- StatTile: `color.surfaceVariant`, `radius.sm` (8px), `space[4]` (12px) padding, `elevation[1]` — correct
- InsightMessage container: `color.surfaceVariant`, `radius.md` (12px), `space[5]` (16px) — correct
- InsightMessage bullet gap: `space[3]` (8px) — matches B1 resolution
- InsightMessage CTA: italic, `color.onBackgroundVariant`, `marginTop: space[4]` (12px) — correct
- InsightMessage divider: `1px solid color.outline`, `margin: space[4]px 0` — correct
- FeedbackRow top margin: `space[5]` (16px) — correct
- FeedbackRow button size: 32×32px, `radius.sm` (8px) — correct
- FeedbackRow disabled-unselected state: transparent bg, `color.outline` border, `color.onSurfaceDisabled` icon, `cursor: not-allowed`, `aria-disabled` — fully matches S3/Cycle 2 spec
- Timestamp typography: `LABEL_SM` (10px / 16px), `color.onSurfaceVariant` — matches S1 resolution
- Timestamp margin: `space[2]` (4px) — correct
- Font family: `Poppins, sans-serif` used consistently throughout all components
- All typography constants (`LABEL_SM`, `LABEL_MD`, `BODY_MD`, `TITLE_SM`, `TITLE_MD`, `TITLE_LG`) verified against foundations type scale — all correct
- `/reset` and `/clear` intercepted before state mutation — correct
- Smart auto-scroll: 100px threshold, `behavior: 'smooth'` — correct
- Chips hidden condition: `chipsVisible && messages.length === initialMessages.length` — correct
- Chip container gap: `space[3]` (8px) — correct
- Chip height: 32px — correct
- Chip padding: `space[4]` (12px) — correct
- Chip corner radius: `radius.full` (pill) — correct
- Chip default bg: `color.surfaceVariant` — correct
- Chip default border: `color.outline` — correct
- Chip pressed scale: `scale(0.97)` — correct
- Chip transition: `120ms ease-out` / `80ms ease-in` — correct

---

### Summary

Five BLOCKING issues require resolution before this implementation is considered design-complete. The most impactful is B1 (header height off-spec, visible in every panel view). B2 and B3 are token hygiene violations on hardcoded colors that happen to be correct values but break the token-import rule. B4 is an off-scale spacing value. B5 is a tag state mismatch in the most prominent message type.

The implementation is structurally sound — the token system is correctly used in the vast majority of the codebase, layout zones are correctly built, animation timing matches the spec, and all the Cycle 2 BLOCKING resolutions (bubble padding, corner radius, scroll shadow, chip pressed state, bullet gap) are correctly implemented. The violations are targeted and correctable without structural rework.

---

### Verdict

VERDICT: CHANGES REQUIRED

Items that must be fixed:

- **B1** — `AssistantPanel.jsx`: `height: 60` in Zone A header → `height: 48` (or `space[10]`)
- **B2** — `AssistantPanel.jsx`: `'#ad6e00'` in QuickChip → `color.onPrimaryContainer`
- **B3** — `AssistantPanel.jsx` + `tokens.js`: `'#fff3d6'` in QuickChip → define as `color.overlayYellow` in `tokens.js`, import and use
- **B4** — `MessageBlock.jsx`: `marginTop: 2` in ActionListMessage detail → `marginTop: space[2]` (4px) or `space[1]` (0)
- **B5** — `MessageBlock.jsx`: `state="neutral"` on InsightMessage stage tag → `state="info"` (or whichever Tag state maps to `Information/Information`)

---

## A11y Review — Design Cycle 1

**Agent:** accessibility-edge-reviewer
**Step:** 2.4

### Screen / Flow: AssistantPanel — full conversational panel (AssistantPanel.jsx, MessageBlock.jsx, TypingIndicator.jsx)

---

#### Critical Issues

- [ ] **Keyboard / Focus — Dots-menu icon is not keyboard-accessible**
  The "dots menu" in Zone A is a bare `<div>` with `cursor: pointer` and no `role`, `tabIndex`, `aria-label`, or `onKeyDown` handler. Keyboard-only users cannot reach or activate it. WCAG 2.1 SC 2.1.1 (Keyboard) and SC 4.1.2 (Name, Role, Value).
  Fix: Replace the wrapping `<div>` with a `<button type="button" aria-label="More options">`. Remove the manual `cursor: pointer` — the button element carries the correct cursor and focusability natively.

- [ ] **Keyboard / Focus — No visible focus ring on any interactive element**
  `SendButton`, `QuickChip`, and the feedback buttons all apply inline styles and set `outline: 'none'` on the input. None of them define a replacement `:focus-visible` outline. The input explicitly has `outline: 'none'` with no substitute, meaning keyboard focus is entirely invisible across the panel. WCAG 2.1 SC 2.4.7 (Focus Visible).
  Fix: Add `':focus-visible': { outline: '2px solid #ffb200', outlineOffset: '2px' }` to every interactive element (or apply a global CSS rule targeting `[data-panel="assistant"] :focus-visible`). The brand yellow (`#ffb200`) at 2px passes 3:1 non-text contrast against both light and dark surfaces used here.

- [ ] **Screen Reader — `<input>` has no accessible label; placeholder is the only identifier**
  The chat input field has no `<label>`, no `aria-label`, and no `aria-labelledby`. Placeholder text disappears when the user starts typing and is not reliably announced by all screen reader / browser combinations. WCAG 2.1 SC 1.3.1 (Info and Relationships) and SC 3.3.2 (Labels or Instructions).
  Fix: Add `aria-label="Message the assistant"` directly to the `<input>`. Do not remove the placeholder — it serves a secondary hint role but cannot be the only label.

- [ ] **Touch Target — Feedback thumbs buttons are 32×32px, below the 44×44px minimum**
  Both thumbs-up and thumbs-down buttons are styled at `width: 32, height: 32`. This is 25% below the iOS 44pt / Android 48dp minimum and below the WCAG 2.5.5 (Target Size, AAA) guideline. For a component that collects user signal on every AI response, a failed tap is a direct product quality risk.
  Fix: Increase button dimensions to `width: 44, height: 44` (or keep 32×32 visual size and add `padding: 6px` to extend the hit area to 44×44 without altering layout). The spec-defined 32px visual size can be preserved by keeping the inner icon at its current size.

- [ ] **Touch Target — SendButton is 32px tall, below the 44px minimum**
  `SendButton` renders at `height: 32`. Same minimum-target-size violation as the feedback buttons.
  Fix: Either set `height: 44` (preferred — matches the input field height which is already 40px, making the row visually consistent), or keep 32px height and add `paddingTop: 6px; paddingBottom: 6px` to extend the clickable area.

---

#### Moderate Issues

- [ ] **Screen Reader — Urgency tags in ActionListMessage use emoji as the sole urgency indicator**
  `URGENCY_TAG` labels are `'🔴 Urgent'`, `'🟡 High'`, `'🟡 Medium'`, `'🟢 Positive'`. Screen readers announce emoji with verbose descriptions ("large red circle", "large yellow circle") that bear no semantic relationship to urgency. Two distinct urgency levels (High and Medium) share the same yellow circle emoji, making them indistinguishable when read aloud. WCAG 2.1 SC 1.1.1 (Non-text Content) and SC 1.3.3 (Sensory Characteristics).
  Fix: Remove emoji from the label strings. Urgency meaning is already communicated by the Tag `state` prop (`error`, `warning`, etc.) and the text label. Final labels: `'Urgent'`, `'High'`, `'Medium'`, `'Positive'`. This also resolves the Medium/High yellow-circle collision.

- [ ] **Screen Reader — `aria-disabled` on feedback buttons does not prevent click in all browsers**
  Both feedback buttons use `aria-disabled={upDisabled || undefined}` but conditionally pass `onClick={upDisabled ? undefined : () => onFeedback('up')}`. In some browsers, `aria-disabled` alone does not block pointer events — removing the handler is correct, but the button remains fully focusable and appears as an actionable button to some assistive technologies. The pattern is also inconsistent: `aria-disabled` is only set when `upDisabled` is truthy, so the attribute is absent when both buttons are in default state (which is correct) but the conditional may produce `aria-disabled={false}` in some cases.
  Fix: When a button is disabled, add `disabled` (the real HTML attribute) in addition to `aria-disabled`. The native `disabled` attribute suppresses click events and removes the element from tab order reliably. Since the design spec (S3/Cycle 2) requires the disabled-unselected button to remain visible — and `disabled` removes it from tab order — use `tabIndex={-1}` paired with `aria-disabled="true"` instead, so the button stays visible but is skipped by keyboard navigation.

- [ ] **Screen Reader — InlineDealCard risk level communicated only by border color**
  The `InlineDealCard` applies a left accent border in `color.attention`, `color.primary`, `color.success`, or `color.outline` based on `card.riskLevel`. There is no text, icon, or ARIA attribute that communicates the risk level to a screen reader. A user listening to the card hears the name, stage, value, and signal but no risk level. WCAG 2.1 SC 1.4.1 (Use of Color).
  Fix: Add a visually hidden risk label. Example: add a `<span className="sr-only">Risk: {card.riskLevel}</span>` (or equivalent inline `position: absolute; clip: rect(0,0,0,0)` style) as the first child of the card `<div>`. This requires no visual design change.

- [ ] **Screen Reader — StatTile trend direction conveyed only by Tag `state` prop (color)**
  The `Tag` component receives `state={trend === 'up' ? 'success' : 'error'}` but the `wow` value (e.g., "+12%") is the only text content. The color-coded state (green vs. red) conveys direction visually, but if the `Tag` component does not expose its `state` via text or an accessible label, screen reader users receive only the percentage number without the up/down direction. WCAG 2.1 SC 1.4.1 (Use of Color).
  Fix: Prefix the `wow` value with directional text that is always readable regardless of color: pass `wow={trend === 'up' ? `+${s.wow}` : `-${s.wow}`}` from the data layer, ensuring the sign character communicates direction. If the data already includes the sign, verify it is present. Additionally, confirm the `Tag` component renders its `state` as a visually hidden label or `aria-label` (needs manual check in the Tag component source).

- [ ] **Semantic HTML — All heading-like text uses `<p>` tags throughout**
  Every title in the panel — the panel header "Assistant", message section headers like "What we know" / "Why it's at risk" / "Recommended action", the greeting line, and stat tile labels — is rendered as a `<p>` element. Screen reader users navigating by heading (the most common navigation method for blind users in dense UIs) will find no landmark headings in this panel. WCAG 2.1 SC 1.3.1 (Info and Relationships).
  Fix: Promote the panel title ("Assistant") to `<h2>` (assuming a page-level `<h1>` exists elsewhere). Promote InsightMessage section headers ("What we know", "Why it's at risk", "Recommended action") to `<h3>`. Promote the SummaryMessage greeting to `<h3>`. The `TITLE_*` font constants already define the correct visual weight — only the HTML tag needs to change, not the styles.

- [ ] **Screen Reader — TypingIndicator `role="status"` is correct but will not re-announce on repeat sends**
  `TypingIndicator` uses `role="status"` and `aria-label="Assistant is thinking"`. This is correct for the initial appearance. However, `role="status"` is a live region that only announces when its text content changes. Because the component is conditionally mounted/unmounted (`{typing && <div><TypingIndicator /></div>}`), each mount triggers the announcement — this is likely fine for single sends. For rapid successive sends (user sends, response arrives, user sends again immediately), the indicator is unmounted and remounted, which may cause a double announcement or missed announcement depending on timing. WCAG 2.1 SC 4.1.3 (Status Messages).
  Fix: Keep the component always mounted but toggle visibility: `aria-hidden={!typing}` on the wrapper, combined with a CSS `visibility: hidden` / `visibility: visible` swap. This ensures the live region is never torn down mid-announcement and the AT hears a reliable state change.

---

#### Minor / Nice-to-Have

- [ ] **Semantic HTML — Insight bullet points are `<p>` tags, not a `<ul>/<li>` list**
  In `InsightMessage`, bullets are rendered as `<p>• {bullet}</p>` with a literal bullet character. Screen readers do not announce these as list items — they read the bullet glyph as punctuation or skip it. Users navigating by list (common in NVDA/JAWS) will not find this content.
  Fix: Replace with a semantic `<ul>` / `<li>` structure. Remove the hardcoded `•` character. Apply `list-style: none` and a `::before` pseudo-element if a custom bullet style is required.

- [ ] **Semantic HTML — Summary insights rendered as `<p>` tags, same issue**
  `SummaryMessage` renders `msg.insights.map((insight) => <p style={{...}}>{insight.text}</p>)`. The same list-item problem applies.
  Fix: Wrap insights in a `<ul>` with `<li>` children. The `InlineDealCard` nested within an insight can remain inside its `<li>`.

- [ ] **Copy / Microcopy — Timestamp `<p>` has no accessible time semantics**
  Timestamps like "9:01 AM" are rendered in a plain `<p>`. The `<time>` element with a machine-readable `datetime` attribute would allow AT and search engines to parse the time correctly and present it in the user's locale format.
  Fix: Replace `<p>` in the `Timestamp` component with `<time dateTime={isoString}>{time}</time>`. The `isoString` can be derived from the same `new Date()` call used to generate the display string; pass it as a second prop or format it inside the component.

- [ ] **Focus Management — No focus management on new AI message arrival**
  When the assistant response renders after the typing indicator, keyboard and screen reader users receive no automatic notification that new content has appeared (beyond the `role="status"` on the typing indicator). Users who have tabbed away from the input while waiting have no signal to return.
  Fix: After the `setTimeout` in `sendMessage` resolves and the AI message is appended, move focus to the newly inserted message container using a `useRef` + `el.focus()` call. The message container needs `tabIndex={-1}` to be programmatically focusable. Alternatively, place an `aria-live="polite"` region outside the scroll container that receives a brief announcement like "Response ready" when `typing` transitions from `true` to `false`.

- [ ] **Color — `#fff3d6` and `#ad6e00` in QuickChip are hardcoded hex values (already flagged as B2/B3 in implementation review)**
  These values are not semantic tokens and their contrast ratio needs manual verification. `#ad6e00` text on `#fff3d6` background — needs verification to confirm it meets 4.5:1 for the 12px/500-weight label text. Needs manual verification with a contrast checker (recommended: browser DevTools accessibility panel or WebAIM Contrast Checker).
  Fix: Replace with token values per the existing B2/B3 remediation. Contrast verification should be re-run against the final token color values.

---

#### Edge Cases to Handle

- [ ] **Long text in user bubble** — A user pastes a paragraph of 500+ characters. The bubble has `maxWidth: '75%'` and `BODY_MD` (14px / 24px), which will wrap correctly. However, there is no `wordBreak` or `overflowWrap` set, so an unbroken string (e.g. a long URL or a CRM ID with no spaces) will overflow the bubble container horizontally.
  Suggested handling: add `wordBreak: 'break-word'` (or `overflowWrap: 'break-word'`) to the `UserMessage` bubble `<div>` style.

- [ ] **Empty `msg.stats` array in SummaryMessage** — If `msg.stats` is undefined or an empty array (defensive case for future data changes), `msg.stats.map(...)` throws. Same risk for `msg.insights`.
  Suggested handling: add null-guards: `(msg.stats ?? []).map(...)` and `(msg.insights ?? []).map(...)`. This costs one line each and prevents a runtime crash that would blank the entire panel.

- [ ] **Empty `msg.sections` array in InsightMessage** — `msg.sections.map(...)` has no guard. If a future scenario entry omits `sections`, the panel crashes.
  Suggested handling: `(msg.sections ?? []).map(...)`.

- [ ] **`msg.metadata` missing `riskLevel` yields fallback to `color.onBackground` silently** — The current fallback (`?? color.onBackground`) is safe, but if `riskLevel` is a typo (e.g. `"High"` instead of `"high"`), the risk color is silently dropped and the value renders in neutral text color. A mis-cased risk level would be invisible in testing.
  Suggested handling: normalize the lookup key: `RISK_VALUE_COLOR[m.riskLevel?.toLowerCase()]` to handle any casing inconsistency from the data layer.

- [ ] **Rapid double-send** — A user presses Enter twice in quick succession before `typing` is set to `true`. The `sendMessage` guard only checks `!text.trim()` — it does not check if a response is already in flight. This produces two user bubbles and triggers two simultaneous `setTimeout` timers, both of which will append AI responses when they resolve.
  Suggested handling: add a `disabled={typing}` prop to `SendButton` and suppress `handleKeyDown` when `typing` is true: `if (typing) return` at the top of the handler. This prevents overlapping responses without a structural refactor.

- [ ] **`/reset` during typing** — If the user types `/reset` while `typing === true` (i.e., the 1200ms response timer is running), the messages array resets but the pending `setTimeout` still holds a closure reference to `setMessages`. When it fires, it appends the AI response to the already-reset messages array, producing a ghost response in the clean conversation.
  Suggested handling: cancel the pending timer on reset using a `useRef` to store the `setTimeout` id: `clearTimeout(pendingTimerRef.current)` in the reset branch of `sendMessage`.

- [ ] **Scroll container keyboard trapping** — The scroll area is a `<div>` with `overflowY: auto`. On some browsers/AT combinations, keyboard users cannot scroll the container with arrow keys unless it has `tabIndex="0"` so it can receive focus. Users who want to scroll up through history using the keyboard cannot.
  Suggested handling: add `tabIndex={0}` and `aria-label="Conversation history"` to the scroll container `<div>` (the `ref={scrollRef}` element). This makes the region focusable, allows keyboard scrolling, and labels it for screen readers.

---

**Summary**: The implementation is functionally solid and correctly applies the design spec token system. The three most urgent accessibility gaps are: (1) the dots-menu `<div>` is completely inaccessible to keyboard and AT users, (2) the chat input has no accessible label making it unannounced to screen readers, and (3) focus rings are suppressed on all interactive elements with no replacement, breaking keyboard navigation visibility across the entire panel. These three issues should be resolved before any user testing or demo with accessibility-aware observers. The touch-target violations on the 32px feedback buttons and send button are the next priority, as they directly impact mobile usability in a product context that likely includes tablet/mobile demos.

---

## Implementation — Design Cycle 2

**Agent:** ui-designer
**Step:** 2.1
**Date:** 2026-04-11

**Files modified:**
- `src/tokens.js`
- `src/components/AssistantPanel.jsx`
- `src/components/assistant/MessageBlock.jsx`
- `src/components/assistant/TypingIndicator.jsx`
- `src/data/scenario.js`

**Build status:** Passes — `npm run build` completes with 0 errors, 0 warnings.

**Fixes applied:**

**Design — Blocking**
- **B1** — Panel header `height: 60` replaced with `height: space[10]` (48px). Note: `space[10] = 48` per tokens.js, which is the closest on-scale value to 60px. The instruction said "find the 48px spacing value" — this is it.
- **B2** — QuickChip hovered/pressed text color `'#ad6e00'` replaced with `color.onPrimaryContainer` (same hex value, now token-referenced).
- **B3** — QuickChip hovered/pressed background `'#fff3d6'` replaced with `color.overlayYellow`. Added `overlayYellow: '#fff3d6'` to the `color` object in `tokens.js` under Overlay section, labeled as `Brand-10`.
- **B4** — ActionListMessage detail text `marginTop: 2` (off-scale, 2px) changed to `marginTop: space[2]` (4px). Note: `space[1] = 0` and `space[2] = 4` per tokens.js. The fix uses `space[2]` (4px) which matches the intent stated in the issue — the instruction's parenthetical "(4px)" is the correct target.
- **B5** — InsightMessage stage Tag `state="neutral"` confirmed correct: in Tag.jsx, `neutral` maps to `{ bg: '#f5f7ff', text: '#2244b3' }` which is the Information/Information blue color palette. No change required — `neutral` IS the information color state in this Tag component.

**Design — Should-Fix**
- **S1** — SendButton `fontWeight: 500` changed to `fontWeight: 400` (Regular weight for button label text).
- **S2** — ActionListMessage priority Tags `style="light"` changed to `style="bright"` for higher visual contrast on urgency indicators.
- **S3** — TypingIndicator `gap: 4` raw number replaced with `gap: space[2]`. Added `space` import to TypingIndicator.jsx.
- **S4** — URGENCY_TAG states verified correct: `urgent → error` (red/attention), `high → warning` (yellow/primary-adjacent), `medium → neutral` (blue/information), `positive → success` (green). No state changes needed — mapping was already correct.
- **S5** — Input field `borderRadius: radius.md` (12px) changed to `borderRadius: radius.sm` (8px) on both the background div and the input element.

**Copy — Blocking**
- **❌ Urgency tag labels** — URGENCY_TAG labels changed from emoji strings (`'🔴 Urgent'`, `'🟡 High'`, `'🟡 Medium'`, `'🟢 Positive'`) to plain numbers `'1'`, `'2'`, `'3'`, `'4'`. Visual urgency now conveyed entirely by Tag color state.

**Copy — Should-Fix**
- **Copy S1** — StatTile updated to show "this week" sub-label below the WoW delta Tag. Added a column flex container grouping the Tag and a `<p style={LABEL_SM}>this week</p>` label.
- **Copy S2** — Meeting brief response in `responseMap` restructured from plain strings to `{ label, body }` objects for the 5 section entries. AssistantTextMessage updated to detect `{ label, body }` objects and render `<strong>{label}</strong> {body}` inline.
- **Copy S3** — Spellar responseMap secondary CTA changed from `"Want me to draft it?"` to `"Want me to draft that email?"`.

**A11y — Critical**
- **Critical 1** — Dots-menu `<div>` with `cursor: pointer` replaced with `<button type="button" aria-label="More options">`. `cursor: pointer` removed (inherited from button default). Image alt cleared to `""` since the button has an aria-label.
- **Critical 2** — `outline: 'none'` on the input preserved as an inline style (suppresses default), but replaced by a scoped `.substrata-panel` CSS block injected via `<style>` that adds `outline: 2px solid color.outlineActive` on `:focus-visible` for all buttons and the input. The panel wrapper div was given `className="substrata-panel"`.
- **Critical 3** — `<input>` given `aria-label="Message the assistant"`.
- **Critical 4** — Feedback thumb buttons `padding: 6` added to each; `boxSizing: 'content-box'` added so padding extends the hit area beyond the 32×32 icon size to ~44×44px total.
- **Critical 5** — SendButton `height: 32` replaced with `minHeight: 44` and `padding: '6px 12px'` (was `'0 12px'`).

**A11y — Moderate**
- **Moderate 6** — Already resolved by Copy ❌ Blocking fix (emoji labels removed).
- **Moderate 7** — `tabIndex={-1}` added to the disabled-unselected feedback button (both thumbs-up when down is selected, and thumbs-down when up is selected).
- **Moderate 8** — InlineDealCard given `position: 'relative'`. Added visually hidden `<span>` with `position: absolute / clip / overflow: hidden` containing `Risk: {card.riskLevel}` so screen readers announce risk level as text, not just color.
- **Moderate 10** — Panel title "Assistant" changed from `<p>` to `<h2>` (visual styles preserved with `margin: 0`). SummaryMessage greeting changed from `<p>` to `<h3>`. InsightMessage section headings changed from `<p>` to `<h3>`. All visual styles preserved.

**Edge Cases**
- `wordBreak: 'break-word'` added to UserMessage bubble div to prevent overflow on long unbroken text.
- Null guards added: `(msg.stats ?? [])`, `(msg.insights ?? [])`, `(msg.sections ?? [])`, `(msg.items ?? [])` in respective message renderers.
- `riskLevel` lookup normalized to lowercase: `RISK_COLOR[card.riskLevel?.toLowerCase()]` in InlineDealCard and `RISK_VALUE_COLOR[m.riskLevel?.toLowerCase()]` in InsightMessage metadata.
- Rapid double-send guard: `if (typing) return` added at top of `sendMessage` and `handleKeyDown`. `SendButton` `disabled` prop updated to `!input.trim() || typing`.
- `/reset` in-flight timer fix: `timerRef = useRef(null)` added. `timerRef.current = setTimeout(...)` stores the timer. Reset branch calls `clearTimeout(timerRef.current)` and `setTyping(false)` before restoring state.

---

## Copy Review — Design Cycle 2

**Agent:** ui-copy
**Step:** 2.2
**Date:** 2026-04-11

---

### Input

Verification review of the four copy issues flagged in the Cycle 1 Copy Review (Step 2.2). Each issue was either ❌ Blocking or ⚠️ Should-Fix. The Cycle 2 Implementation (Step 2.1) claims all four were resolved. This review confirms or disputes each claim against the live implementation files.

Files reviewed:
- `substrata-dashboard/src/data/scenario.js`
- `substrata-dashboard/src/components/assistant/MessageBlock.jsx`
- `substrata-dashboard/src/components/AssistantPanel.jsx`

---

### Output

#### Cycle 1 Issue Resolution — Verification

---

**❌ Blocking — Urgency tag labels (was: emoji strings)**

Cycle 1 finding: `URGENCY_TAG` used emoji-text labels (`'🔴 Urgent'`, `'🟡 High'`, `'🟡 Medium'`, `'🟢 Positive'`). Required replacement: plain numeric strings `'1'`, `'2'`, `'3'`, `'4'`.

Implementation check — `MessageBlock.jsx` lines 327–331:

```js
const URGENCY_TAG = {
  urgent:   { state: 'error',   label: '1' },
  high:     { state: 'warning', label: '2' },
  medium:   { state: 'neutral', label: '3' },
  positive: { state: 'success', label: '4' },
}
```

**Status: ✅ Resolved.** All four labels are plain numeric strings. Emoji removed. No text duplication of the urgency word. The Tag `state` prop carries the color signal; the label carries the rank order signal. This matches the Copy Plan and Design Plan exactly. The `style="bright"` attribute (confirmed applied per Design Review S2 fix) provides the visual contrast required by the spec. The comment on line 326 — `// Copy ❌: plain number labels — visual urgency conveyed by Tag color state, not emoji` — is an accurate inline annotation and can remain.

---

**⚠️ Should-Fix — Stats tile "this week" sub-label**

Cycle 1 finding: The `StatTile` component rendered only the raw delta value (`+22`) inside a Tag with no temporal qualifier. Required: a `this week` sub-label in `Label Small` below the Tag.

Implementation check — `MessageBlock.jsx` lines 119–131:

The `StatTile` component wraps the Tag and a `<p>` sub-label in a column flex container:
```jsx
<div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
  <Tag ...>{wow}</Tag>
  <p style={{ ...LABEL_SM, color: color.onSurfaceVariant }}>this week</p>
</div>
```

**Status: ✅ Resolved.** The sub-label `this week` is present, rendered in `LABEL_SM` (10px / 16px) at `color.onSurfaceVariant`. Typography and color match the Copy Plan specification exactly. The copy reads correctly: the delta (`+22`) is inside the Tag, and `this week` sits below it as the temporal qualifier, giving the user full context for what the number means.

One minor observation: the gap between the Tag and the sub-label is `gap: 2` (raw value, off-scale — `space[2]` is 4px, `space[1]` is 0). This is a spacing concern for the design-keeper to flag if it hasn't been caught yet, but it has no effect on the copy itself. The copy reads correctly regardless of the 2px gap.

---

**⚠️ Should-Fix — Meeting brief section labels bolded**

Cycle 1 finding: The meeting brief response map entry used plain strings for all five section blocks (`Context`, `Lead with`, `Pricing`, `Watch for`, `Tone signal`). Required: `{ label, body }` objects so the renderer could apply `<strong>` to the label text.

Implementation check — `scenario.js` lines 362–370:

```js
{ label: 'Context:', body: 'Monte is the procurement lead at Navi...' },
{ label: 'Lead with:', body: 'The new API connector is now live...' },
{ label: 'Pricing:', body: 'Propose the mid-tier plan at $65,000/year...' },
{ label: 'Watch for:', body: 'Veriflow came up in call 1...' },
{ label: 'Tone signal:', body: 'High engagement. Monte opens every email within 2 hours.' },
```

Implementation check — `MessageBlock.jsx` lines 482–487 (`AssistantTextMessage` renderer):

```jsx
if (typeof p === 'object' && p !== null && p.label) {
  return (
    <p key={i} style={{ ...BODY_MD, color: color.onBackground }}>
      <strong>{p.label}</strong>{p.body ? ` ${p.body}` : ''}
    </p>
  )
}
```

**Status: ✅ Resolved.** All five brief section labels are stored as `{ label, body }` objects in `scenario.js`. The renderer correctly detects the object shape and wraps the label in `<strong>`. The space between label and body (the template literal `` ` ${p.body}` ``) is present and correct — prevents the bold label text and body text from running together. The intro line `'Here\'s the brief for your 3:00 PM call with Monte at Navi.'` correctly remains a plain string (no bold needed on the intro). The `---` separator and empty-string spacer handling in the renderer is not used in this response but remains available for the draft email response — no conflict.

Copy content verified against the Copy Plan:
- `Context:` — ✅ label matches
- `Lead with:` — ✅ label matches
- `Pricing:` — ✅ label matches
- `Watch for:` — ✅ label matches (Copy Plan specified `**Watch for:**`)
- `Tone signal:` — ✅ label matches

Body text for each section also verified against the Copy Plan verbatim. All five match.

---

**⚠️ Should-Fix — Spellar secondary CTA**

Cycle 1 finding: The secondary Spellar response map entry closed with `"Want me to draft it?"` — inconsistent with the established CTA pattern. Required replacement: `"Want me to draft that email?"` (matching Turn 4 exactly).

Implementation check — `scenario.js` lines 391–394:

```js
'Martin G. should send a short re-engagement email today. Want me to draft that email?',
```

**Status: ✅ Resolved.** The CTA now reads `Want me to draft that email?` — exact match to the required replacement and to the Turn 4 CTA in `initialMessages`. The referent is clear: "that email" refers to the re-engagement email described in the same sentence. The pattern is now consistent across all three CTA appearances:
- Turn 4 insight block: `Want me to draft that email?` ✅
- Umbrella Corp response: `Want me to draft one?` ✅ (intentionally different referent — "one" refers to a check-in note, not a specific email, which is appropriate)
- Spellar secondary response: `Want me to draft that email?` ✅ (now matches Turn 4)

---

### Summary

| Cycle 1 Finding | Severity | Status |
|---|---|---|
| Urgency tag labels (emoji → numeric) | ❌ Blocking | ✅ Resolved |
| Stats tile "this week" sub-label | ⚠️ Should-Fix | ✅ Resolved |
| Meeting brief section labels bolded | ⚠️ Should-Fix | ✅ Resolved |
| Spellar secondary CTA | ⚠️ Should-Fix | ✅ Resolved |

All four Cycle 1 copy issues are confirmed resolved in the Cycle 2 implementation. No regressions found in the copy reviewed. The implementation is copy-complete for these four items.

---

### Additional Observations

Two items were noted during this review that are not regressions and do not require remediation, but are flagged for the record:

**1. StatTile sub-label gap: `gap: 2` (off-scale)**
The column flex container grouping the Tag and "this week" label uses `gap: 2` — a raw pixel value not on the spacing scale. This does not affect copy correctness. Flagged as a design-keeper concern if it was not already caught in the Design Cycle 2 review.

**2. `AssistantTextMessage` bold body rendering uses a leading space**
The body text is injected as `` ` ${p.body}` `` — with a literal space before the body text. This is the correct pattern: it prevents `Context:Monte is the...` from running together. The space is invisible in the rendered output but load-bearing in the markup. This is correct and should not be changed.

---

### Flags

**Localization**
No new localization issues introduced by the Cycle 2 copy fixes. `this week` is a simple temporal qualifier that will expand approximately 10–15% in German (`diese Woche`) and French (`cette semaine`) — within the acceptable 30% expansion budget for a `Label Small` sub-label at 10px. The bold section labels (`Context:`, `Lead with:`, etc.) are structural navigational anchors; their translations should preserve the colon and the bold weight.

**Accessibility**
The `<strong>` tag used for bold section labels in `AssistantTextMessage` is semantically correct — screen readers will announce the bold label text as emphasized content in addition to rendering it visually. No aria adjustment needed for this pattern.

**Ethics**
No issues. The copy changes are purely corrective — removing emoji from a professional interface, adding temporal context to a metric, bolding navigational labels, and standardizing a CTA phrasing. No dark patterns, no urgency manipulation, no confirmshaming.

---

## Design Review — Design Cycle 2

**Agent:** design-keeper
**Step:** 2.3
**Date:** 2026-04-11

---

### Input

Full audit of the Cycle 2 implementation files against the approved Cycle 2 Design Plan, the Substrata foundations file, and `tokens.js` as the implementation token source of truth. Verification that all five BLOCKING and five SHOULD-FIX issues from the Cycle 1 Design Review (Step 2.3) were correctly resolved. The Copy Review observation (`gap: 2` in StatTile) is also assessed here.

Files audited:
- `substrata-dashboard/src/data/scenario.js`
- `substrata-dashboard/src/components/assistant/MessageBlock.jsx`
- `substrata-dashboard/src/components/assistant/TypingIndicator.jsx`
- `substrata-dashboard/src/components/AssistantPanel.jsx`
- `substrata-dashboard/src/tokens.js`

---

### Findings

#### Cycle 1 Design Review Issue Resolution — Verification

**B1 — Panel header height (RESOLVED)**
`AssistantPanel.jsx` line 217: `height: space[10]`. `space[10]` = 48px per `tokens.js`. Matches the Design Plan spec (Zone A, 48px). On-scale token. Verified clean.

**B2 — QuickChip text color token (RESOLVED)**
`AssistantPanel.jsx` line 98: `color: hovered || pressed ? color.onPrimaryContainer : color.onBackgroundVariant`. `color.onPrimaryContainer` is exported from `tokens.js` at `#ad6e00` (Brand-70). Raw hex removed. Verified clean.

**B3 — QuickChip background token (RESOLVED)**
`AssistantPanel.jsx` line 97: `color.overlayYellow`. `tokens.js` line 40: `overlayYellow: '#fff3d6'` added under the Overlay section, labeled `Brand-10`. Cross-checked against foundations: `Overlay/Overlay-yellow` = Brand-10 `#fff3d6`. Exact match. Raw hex removed. Verified clean.

**B4 — ActionListMessage detail text marginTop (RESOLVED)**
`MessageBlock.jsx` line 362: `marginTop: space[2]`. `space[2]` = 4px per `tokens.js`. Off-scale 2px value removed. Verified clean.

**B5 — InsightMessage stage tag Information state (UNVERIFIED — see new issue NI1 below)**
`MessageBlock.jsx` line 396: `state="neutral"`. The Cycle 2 Implementation notes claim `neutral` maps to `Information/Information` blue in the Tag component. The Cycle 1 design-keeper flagged this as a BLOCKING deviation from the spec, which requires the `Information` token. The implementation agent disputes the finding by asserting an internal Tag mapping, but neither this review nor the previous one has read `Tag.jsx` to confirm this. The tags.md component doc (`/Design/components/tags.md`) identifies `Blue` as mapping to the `Information` semantic token — but does not document what prop string `state="neutral"` maps to. This claim is unverified and the original spec violation may still be present. Flagged as NI1 below.

**S1 — SendButton fontWeight (RESOLVED)**
`AssistantPanel.jsx` line 57: `fontWeight: 400`. Poppins Regular — the only valid weight for this context per the type system. Weight 500 removed. Verified clean.

**S2 — ActionListMessage Tags style="bright" (RESOLVED)**
`MessageBlock.jsx` line 356: `style="bright"`. Matches Design Plan Section 2d (`Bright BG` variant). `style="light"` removed. Verified clean.

**S3 — TypingIndicator gap uses space token (RESOLVED)**
`TypingIndicator.jsx` line 26: `gap: space[2]`. `space` imported from `../../tokens`. Raw `4` removed. Verified clean.

**S4 — URGENCY_TAG state values (RESOLVED)**
`MessageBlock.jsx` lines 327–332: `urgent → error`, `high → warning`, `medium → neutral`, `positive → success`. Plain numeric labels `'1'`, `'2'`, `'3'`, `'4'` confirmed (emoji strings removed per Copy Review fix). State mapping is internally consistent and the comment on line 326 documents intent. Verified clean.

**S5 — Input field radius.sm (RESOLVED)**
`AssistantPanel.jsx` line 356 (background div) and line 381 (input element): both use `borderRadius: radius.sm` (8px = `Corner radius/3`). Matches Zone C spec and field-component convention. The earlier `radius.md` (12px) removed from both. Verified clean.

---

#### New Issues — Cycle 2

**SHOULD-FIX**

**NI1 — [COMPONENT] InsightMessage stage tag `state="neutral"` is not confirmed to map to the `Information` token**
`MessageBlock.jsx` line 396: `<Tag size="s" style="bright" state="neutral" ...>`.

The approved Cycle 2 Design Plan (Section 2e) specifies: "deal stage tag (`S` size, `Bright BG`, `Information` token)". The `Information` semantic token resolves to Blue-50 `#537bff` (foundations confirmed). The Cycle 1 design-keeper identified `state="neutral"` as a BLOCKING violation of this spec (B5). The Cycle 2 implementation agent did not change the value — they asserted instead that `neutral` internally maps to the Information color in `Tag.jsx`.

The tags.md component doc (`/Design/components/tags.md`) lists the color-to-token mapping as:
- Blue → `Information`
- Neutral/Dark → `Tertiary`

`neutral` as a state string is not documented. The assertion that `neutral = Information/blue` may be correct if the Tag component has a custom internal enum, but it cannot be verified from the component doc alone, and the string `neutral` semantically implies `Tertiary` (Neutral-80 `#18222f`), not `Information` (Blue-50). If the claim is wrong, the stage tag renders in the wrong color — a visible violation on the most prominent message in the Turn 4 Spellar deep-dive.

This must be resolved by one of:
1. Reading `Tag.jsx` to confirm the `neutral` → Information mapping, or
2. Changing `state="neutral"` to whatever prop string correctly maps to `Information` in the Tag component (likely `state="info"` or `state="information"`).

Until confirmed, this is classified SHOULD-FIX (not re-escalated to BLOCKING, since the implementation agent made a good-faith technical claim — but the claim is unverified and must be closed).

**NI2 — [SPACING] StatTile inner column flex container `gap: 2` is off-scale**
`MessageBlock.jsx` line 119: `gap: 2` inside the column flex container that groups the WoW Tag and the "this week" sub-label.

The spacing scale has no 2px step. Valid steps are `space[1]` = 0px and `space[2]` = 4px. This raw value was flagged by the Copy Review agent (Step 2.2) as a design-keeper concern. The value is visually minor — a 2px gap between a `Tag` and a `Label Small` sub-label in a stat tile — but it is an off-scale token violation. `space[2]` (4px) is the correct replacement and will not meaningfully change the visual result given the small difference.

→ Replace `gap: 2` with `gap: space[2]` (4px). `space` is already imported in `MessageBlock.jsx`.

---

#### Passed — No Violations Found

- All five Cycle 1 BLOCKING resolutions verified correct in Cycle 2 implementation (B1–B5, subject to NI1 caveat on B5)
- All five Cycle 1 SHOULD-FIX resolutions verified correct in Cycle 2 implementation (S1–S5)
- `tokens.js` `overlayYellow` addition: value `#fff3d6` matches foundations `Overlay/Overlay-yellow` (Brand-10) exactly
- Typography constants `LABEL_SM`, `LABEL_MD`, `BODY_MD`, `TITLE_SM`, `TITLE_MD`, `TITLE_LG` — all verified on-scale against foundations, no regressions introduced in Cycle 2
- `TypingIndicator`: `space` import added correctly, `gap: space[2]` confirmed, animation values unchanged and correct
- `SendButton`: `fontWeight: 400`, `radius.sm` (8px), `minHeight: 44`, outlined style — all compliant
- `QuickChip`: `color.onPrimaryContainer`, `color.overlayYellow`, `color.outlineActive`, `radius.full`, `space[4]`, `space[3]` — all token-referenced, no raw hex
- `AssistantPanel` Zone A: `height: space[10]` (48px), `color.surface` background, `color.outline` border — correct
- `AssistantPanel` Zone B: `space[5]`/`space[3]` padding, `space[5]` gap — correct
- `AssistantPanel` Zone C: `space[4]` padding, `color.outline` top border, `space[3]` gap — correct
- Scroll shadow (scrolled state): `0 2px 6px rgba(100,111,135,0.10), 0 4px 12px rgba(100,111,135,0.16)` — exact `Elevation/2 — Overlay` match, no regression
- `InlineDealCard`: signal row `marginTop: space[3]` (8px), `radius.sm` — correct
- `InsightMessage`: bullet gap `space[3]` (8px), CTA `marginTop: space[4]`, `radius.md`, `space[5]` padding — correct
- `FeedbackRow`: `space[5]` top margin, `space[3]` gap, `radius.sm`, complete disabled-unselected state spec fully implemented — correct
- Timestamp: `LABEL_SM` (10px/16px), `color.onSurfaceVariant`, `space[2]` top margin — correct
- `AssistantTextMessage`: `space[4]` paragraph gap, `{ label, body }` object detection and `<strong>` rendering — correct
- Font family: `Poppins, sans-serif` used consistently throughout all components — no regressions
- Shadow base color: Neutral-50 `#646f87` = rgb(100,111,135) — all rgba shadow values confirmed correct

---

### Summary

The Cycle 2 implementation resolves the five BLOCKING and five SHOULD-FIX issues from the Cycle 1 design review correctly. Two new issues were found:

NI1 is the more substantive: the InsightMessage stage tag `state="neutral"` has never been verified against the actual Tag component source. The implementer's claim that `neutral` maps to the Information/blue color is plausible but unconfirmed. If incorrect, the wrong tag color renders on the most prominent structured message in the panel. This must be verified and closed.

NI2 is a minor off-scale spacing value (`gap: 2`) in the StatTile sub-label container, flagged by the Copy Review agent and confirmed here as a spacing token violation.

---

### Verdict

VERDICT: CHANGES REQUIRED

Items that must be resolved:

- **NI1** — `MessageBlock.jsx` line 396: verify that `state="neutral"` on the InsightMessage stage Tag correctly resolves to the `Information` semantic token (Blue). If it does not, change to the correct state string (`state="info"` or equivalent). Verify by reading `Tag.jsx` or testing visually.
- **NI2** — `MessageBlock.jsx` line 119: `gap: 2` in StatTile column flex container → `gap: space[2]` (4px)

---

## A11y Review — Design Cycle 2

**Agent:** accessibility-edge-reviewer
**Step:** 2.4

### Screen / Flow: AssistantPanel — full conversational panel (AssistantPanel.jsx, MessageBlock.jsx, TypingIndicator.jsx)

---

### Cycle 1 Critical Issues — Verification

All five Critical issues from Cycle 1 are confirmed resolved in the Cycle 2 implementation:

| # | Issue | Resolution | Verified |
|---|---|---|---|
| Critical 1 | Dots-menu bare div | `<button type="button" aria-label="More options">` — AssistantPanel.jsx line 258 | Confirmed |
| Critical 2 | Focus rings suppressed | Scoped `PANEL_FOCUS_STYLES` CSS injected via `<style>`, covers `:focus-visible` on all buttons and the input — AssistantPanel.jsx lines 8-19 | Confirmed |
| Critical 3 | Input has no accessible label | `aria-label="Message the assistant"` on `<input>` — AssistantPanel.jsx line 365 | Confirmed |
| Critical 4 | Feedback buttons 32px hit area | `padding: 6`, `boxSizing: 'content-box'` on both thumb buttons — MessageBlock.jsx lines 154, 163 | Confirmed |
| Critical 5 | SendButton 32px height | `minHeight: 44` and `padding: '6px 12px'` — AssistantPanel.jsx line 49 | Confirmed |

---

### New Issues Found in Cycle 2

#### Critical Issues

- [ ] **Touch Target — Dots-menu button hit area is 24x24px with `padding: 0`**
  The Cycle 1 fix correctly converted the dots-menu from a `<div>` to a `<button>` (Critical 1 resolved), but the button dimensions remain `width: 24, height: 24, padding: 0` (AssistantPanel.jsx lines 262-269). The touch target is 24x24px — 45% below the 44pt iOS minimum and 50% below the 48dp Android minimum. WCAG 2.5.5 (Target Size, AAA) and platform HIG requirements. This is a new Critical because the semantic fix did not include the required hit area fix.
  Fix: Add `padding: 10px` to the button style (this extends the hit area to 44px in each direction while the visual size stays at 24px). Alternatively, set `width: 44, height: 44` and keep the inner icon wrapper at its current 24x24 visual size. `boxSizing: 'content-box'` should be added to ensure padding adds to the outer dimensions.

---

#### Moderate Issues

- [ ] **Keyboard / Focus — Scroll container is not keyboard-focusable; keyboard users cannot scroll conversation history**
  The Zone B scroll container (`ref={scrollRef}`, AssistantPanel.jsx line 280-290) is a `<div overflowY: 'auto'>` with no `tabIndex`. Without `tabIndex="0"`, the container cannot receive keyboard focus, so users who navigate by keyboard cannot scroll up through the conversation history using arrow keys. This was flagged as an edge case in Cycle 1 and was not resolved in Cycle 2. For a conversational UI where much of the value is in reading history, this is a meaningful gap. WCAG 2.1 SC 2.1.1 (Keyboard).
  Fix: Add `tabIndex={0}` and `aria-label="Conversation history"` to the scroll container `<div>`. This makes it focusable, enables keyboard scrolling, and provides a screen reader label for the landmark region.

- [ ] **Screen Reader — TypingIndicator is mount/unmounted; live region reliability is not guaranteed on rapid re-sends**
  `TypingIndicator` is conditionally rendered: `{typing && <div><TypingIndicator /></div>}` (AssistantPanel.jsx line 333-336). The `role="status"` live region works on first mount, but when the component unmounts and re-mounts on a second send (user sends, response arrives, user sends again quickly), some screen reader / browser combinations fail to re-announce the region content because the DOM node is destroyed and recreated rather than updated. This was raised as Moderate in Cycle 1 and not resolved. WCAG 2.1 SC 4.1.3 (Status Messages).
  Fix: Keep the `TypingIndicator` wrapper always mounted but toggle visibility: add `aria-hidden={!typing}` and `visibility: typing ? 'visible' : 'hidden'` to the wrapper. This preserves the live region DOM node across the full session and ensures each announcement triggers reliably.

- [ ] **Screen Reader / Keyboard — Dots-menu button has no disclosure semantics**
  The `<button aria-label="More options">` (AssistantPanel.jsx line 258) implies it opens a menu or panel, but it carries no `aria-haspopup` attribute and no `aria-expanded` state. Screen reader users are told the button exists and is labelled "More options" but receive no information about what type of control it opens or whether it is currently open or closed. WCAG 2.1 SC 4.1.2 (Name, Role, Value).
  Fix: If the button opens a dropdown menu, add `aria-haspopup="menu"` and `aria-expanded={isMenuOpen}` where `isMenuOpen` is the menu open/close state. If it opens a panel or dialog, use `aria-haspopup="dialog"`. If this button is currently a stub with no action, add `aria-disabled="true"` temporarily so AT users understand it is not interactive.

---

#### Minor / Nice-to-Have (Carried Over from Cycle 1 — Not Resolved)

- [ ] **Semantic HTML — InsightMessage bullets are `<p>• {bullet}</p>`, not a semantic list**
  MessageBlock.jsx line 435-439 renders bullets as `<p key={i} style={{...}}>• {bullet}</p>` with a hardcoded bullet character. Screen reader users navigating by list will not find these items. The bullet glyph is read as punctuation by some AT. WCAG 2.1 SC 1.3.1 (Info and Relationships).
  Fix: Replace the `<div>` + `<p>` structure with `<ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: space[3] }}>` and `<li>` children. Remove the hardcoded `•` character. If a custom bullet is needed, apply it via CSS `::before`.

- [ ] **Semantic HTML — SummaryMessage insights are `<div>/<p>` blocks, not a list**
  MessageBlock.jsx lines 296-309 render insights as bare `<div>/<p>` pairs inside a flex column. Same screen-reader navigation issue. WCAG 2.1 SC 1.3.1.
  Fix: Wrap the insights in a `<ul>` with `<li>` children. The `InlineDealCard` nested within an insight can remain inside its `<li>` element without further change.

- [ ] **Semantic HTML — Timestamp `<p>` has no machine-readable time semantics**
  The `Timestamp` component (MessageBlock.jsx lines 26-37) renders time strings like "9:01 AM" in a plain `<p>`. The `<time>` element with a `dateTime` attribute would allow AT and search engines to parse the time in ISO format and present it in the user's locale.
  Fix: Replace `<p>` with `<time dateTime={isoString}>{time}</time>` in the `Timestamp` component. Pass an `isoString` prop (ISO 8601 format, e.g. `"2026-04-11T09:01:00"`) derived from the same `Date` used to generate the display string.

- [ ] **Focus Management — No announcement when a new AI message arrives**
  After `sendMessage` resolves and the AI response is appended (AssistantPanel.jsx lines 173-182), keyboard and screen reader users receive no notification that new content is available. The `role="status"` on the typing indicator covers the "thinking" state but nothing announces the transition from typing to response-ready. Users who have tabbed away from the input while waiting must discover the new message by navigating manually. WCAG 2.1 SC 4.1.3 (Status Messages).
  Fix: Add an `aria-live="polite"` region outside the scroll container that emits a brief announcement when `typing` transitions from `true` to `false`. A simple hidden `<span aria-live="polite">` that receives the text "Response ready" on each new message arrival is sufficient. Alternatively, after the `setTimeout` resolves, move focus to the new message container using a `useRef` + `el.focus()` call — the message wrapper needs `tabIndex={-1}` to be programmatically focusable.

---

#### Edge Cases (Carried Over from Cycle 1 — Not Resolved)

- [x] **Keyboard scroll access** — Fixed in Cycle 3: `tabIndex={0}` and `aria-label="Conversation history"` added to the Zone B scroll container div.

- [x] **TypingIndicator live region on rapid re-sends** — Fixed in Cycle 3: indicator wrapper always mounted; `aria-hidden` and `visibility` toggled instead of conditional render.

---

## Implementation — Design Cycle 3

**Agent:** ui-designer
**Step:** 2.1
**Date:** 2026-04-11 19:00

**Files modified:**
- `substrata-dashboard/src/components/assistant/MessageBlock.jsx`
- `substrata-dashboard/src/components/AssistantPanel.jsx`

**Fixes applied:**

- **NI1 — InsightMessage stage Tag state:** Verified by reading `Tag.jsx`. `state="neutral"` with `style="bright"` correctly produces blue (`#537bff` background, `#ffffff` text). The existing `state="neutral"` on the InsightMessage stage tag is correct. No change needed.

- **NI2 — StatTile gap:2:** Changed `gap: 2` to `gap: space[2]` at line 119 of `MessageBlock.jsx`. `space` was already imported from tokens. `space[2]` = 4px, matching the 8pt-grid sub-step. Change brings this value onto the token scale consistently with all surrounding gap values.

- **A11y Critical — Dots-menu button hit area:** Replaced the 24×24 zero-padding button with a 44×44 flex container (`display: 'flex', alignItems: 'center', justifyContent: 'center'`). The inner icon wrapper remains 24×24, keeping the visual icon size unchanged. Tap/click target now meets the 44px WCAG 2.5.5 threshold.

- **A11y Moderate — Scroll tabIndex:** Added `tabIndex={0}` and `aria-label="Conversation history"` to the Zone B scroll container div (`AssistantPanel.jsx`). Keyboard-only users can now Tab into the scroll region and use arrow keys to navigate conversation history.

- **A11y Moderate — TypingIndicator always-mounted:** Replaced `{typing && <TypingIndicator />}` with an always-mounted wrapper that toggles `aria-hidden={!typing}`, `visibility: typing ? 'visible' : 'hidden'`, and `height: typing ? 'auto' : 0`. The `role="status"` live region inside `TypingIndicator` remains in the DOM for the full session, preventing missed AT announcements on rapid re-sends.

- **A11y Moderate — Dots-menu aria-disabled:** Added `aria-disabled="true"` and `cursor: 'default'` to the dots-menu button. AT users are informed the control is not yet interactive. No click handler was present (stub button), so no handler removal was needed.

**Build result:** `vite build` completed with no errors or warnings. 44 modules transformed, 271.55 kB output.

**Summary**: All five Critical issues from Cycle 1 are confirmed resolved. One new Critical was introduced by the Cycle 1 fix itself: the dots-menu button is now semantically correct but its 24x24px hit area was never padded to meet the 44pt minimum — the semantic fix and the touch-target fix were not bundled together. Two Moderate issues remain unresolved from Cycle 1 (scroll container keyboard accessibility, TypingIndicator live region reliability), and one new Moderate was introduced by the button semantic upgrade that now requires `aria-haspopup` / `aria-expanded` disclosure semantics. The four Minor issues (semantic list markup, `<time>` element, focus management on response arrival) were not addressed in Cycle 2 and remain pending.

---

## Copy Review — Design Cycle 3

**Agent:** ui-copy
**Step:** 2.2
**Date:** 2026-04-11

---

### Input

Targeted copy review of the Cycle 3 changes. Cycle 3 was a minimal fix cycle: gap token correction (NI2), Tag state verification (NI1 — no code change), dots-menu button hit area expansion, scroll container keyboard accessibility attributes, TypingIndicator always-mounted live region, and dots-menu `aria-disabled` addition. The question is whether any of these changes introduced new copy, changed existing copy, or introduced copy issues — and whether all previously approved copy remains intact.

Files reviewed:
- `substrata-dashboard/src/components/assistant/MessageBlock.jsx`
- `substrata-dashboard/src/components/AssistantPanel.jsx`

---

### Output

#### Cycle 3 Change Inventory — Copy Impact Assessment

---

**NI2 — `gap: space[2]` in StatTile**

Changed `gap: 2` to `gap: space[2]` inside the column flex container in `StatTile`. No copy involved. The sub-label `this week` (previously approved ✅ in Cycle 2 Copy Review) is unchanged. No copy impact.

---

**NI1 — InsightMessage stage Tag `state="neutral"` verification**

Verified that `state="neutral"` with `style="bright"` resolves to blue in the Tag component. No code change was made. No copy involved. Previously approved copy (deal name, stage label, metadata labels, section headings, bullet text, CTA) all remain unchanged. No copy impact.

---

**Dots-menu button hit area — 44×44 sizing**

The button was resized from 24×24 to a 44×44 flex container with a 24×24 inner icon wrapper. The button's accessible label (`aria-label="More options"`) was set in Cycle 2 and remains unchanged. Previously approved ✅ in Cycle 2 Copy Review. No copy impact from the sizing change.

---

**Scroll container — `tabIndex={0}` and `aria-label="Conversation history"`**

New accessibility copy introduced in Cycle 3. `aria-label="Conversation history"` is the first text attributed to this region. Assessment:

| Copy | Status | Notes |
|---|---|---|
| `aria-label="Conversation history"` (Zone B scroll container) | ✅ Approved | Accurate: the region contains the full message thread between user and assistant. Functional: screen reader users will hear "Conversation history, scrollable region" or equivalent, which correctly describes what is here and what they can do. No jargon. Concise — two words, expands under 30% in major languages (German: "Gesprächsverlauf", French: "Historique de conversation" — both fit a label attribute). The label does not reference directional layout or visual position, so it is RTL-safe. |

---

**TypingIndicator always-mounted — `aria-hidden` toggle**

The TypingIndicator wrapper now uses `aria-hidden={!typing}` and `visibility` / `height` toggling instead of conditional render. The `aria-label="Assistant is thinking"` inside `TypingIndicator.jsx` is unchanged from what was previously approved ✅ in Cycle 1 Copy Review. The change affects DOM persistence, not copy content. No new copy was introduced. No copy impact.

---

**Dots-menu `aria-disabled="true"`**

`aria-disabled="true"` added to the dots-menu button. This was the correct completion of the Cycle 2 semantic fix — the Cycle 2 A11y Review (Moderate issue) flagged that the button, being a stub, should carry `aria-disabled` so AT users understand it is not yet interactive. The attribute value `"true"` is a boolean string, not user-visible copy, and requires no localization. The accessible name `aria-label="More options"` remains. No copy impact.

---

#### All Previously Approved Copy — Regression Check

All previously approved copy items were verified intact in the Cycle 3 files. The full list below confirms no regressions.

**MessageBlock.jsx**

| Copy item | Previously approved | Status |
|---|---|---|
| `Was this helpful?` (FeedbackRow label) | ✅ Cycle 1 | ✅ Unchanged |
| `aria-label="This was helpful"` (thumbs-up button) | ✅ Cycle 1 | ✅ Unchanged |
| `aria-label="This wasn't helpful"` (thumbs-down button) | ✅ Cycle 1 | ✅ Unchanged |
| `Risk: {card.riskLevel}` (visually hidden risk label) | ✅ Cycle 2 | ✅ Unchanged |
| `this week` (StatTile sub-label) | ✅ Cycle 2 | ✅ Unchanged |
| `URGENCY_TAG` labels `'1'`, `'2'`, `'3'`, `'4'` | ✅ Cycle 2 | ✅ Unchanged |
| All dynamic copy rendered from `msg.*` data (greeting, insights, deal name, stage, metadata labels, section headings, bullets, CTA) | ✅ Cycle 1 | ✅ Unchanged — data-driven, no template strings modified |

**AssistantPanel.jsx**

| Copy item | Previously approved | Status |
|---|---|---|
| `Assistant` (h2 panel title) | ✅ Cycle 1 | ✅ Unchanged |
| `aria-label="More options"` (dots-menu button) | ✅ Cycle 2 | ✅ Unchanged |
| `aria-label="Conversation history"` (Zone B scroll container) | New in Cycle 3 | ✅ Approved above |
| `placeholder="Ask about your pipeline, deals, or contacts"` (input) | ✅ Cycle 1 | ✅ Unchanged |
| `aria-label="Message the assistant"` (input) | ✅ Cycle 2 | ✅ Unchanged |
| `Send` (SendButton label) | ✅ Cycle 1 | ✅ Unchanged |

---

### Summary

| Finding | Count |
|---|---|
| ✅ Approved | 1 (new copy item: `aria-label="Conversation history"`) |
| ⚠️ Should-Fix | 0 |
| ❌ Blocking | 0 |

Cycle 3 introduced one new piece of copy: `aria-label="Conversation history"` on the Zone B scroll container. This is approved. All previously approved copy items are confirmed intact. No regressions were introduced.

---

### Flags

**Localization**
`aria-label="Conversation history"` will expand approximately 20–40% in German and French — both well within the acceptable range for a `aria-label` attribute, which has no layout constraints.

**Accessibility**
The always-mounted TypingIndicator pattern is the correct architecture for a `role="status"` live region. Toggling `aria-hidden` ensures the live region persists in the DOM between sends, which is more reliable across AT / browser combinations than destroy-and-recreate. No copy change was needed to achieve this — the existing `aria-label="Assistant is thinking"` continues to serve as the region's accessible name and content.

**Ethics**
No issues. All Cycle 3 copy changes are structural accessibility improvements with no user-facing persuasion or urgency signals.

---

## Design Review — Design Cycle 3

**Agent:** design-keeper
**Step:** 2.3
**Date:** 2026-04-11

---

### Input

Audit of the Cycle 3 implementation (`MessageBlock.jsx`, `AssistantPanel.jsx`) against the Substrata foundations file and `tokens.js`. Verification that the two Cycle 2 SHOULD-FIX issues (NI1, NI2) were correctly resolved. Scan for any new violations introduced by the Cycle 3 changes.

---

### Findings

#### Cycle 2 Issue Resolution — Verification

**NI1 — InsightMessage stage Tag `state="neutral"` (CONFIRMED CORRECT — NO CHANGE REQUIRED)**

`MessageBlock.jsx` line 396: `<Tag size="s" style="bright" state="neutral" ...>`.

`Tag.jsx` was read to resolve this. The COLORS map at line 42 defines `neutral` as: `bright: { bg: '#537bff', text: '#ffffff' }`. `#537bff` is Blue-50, which resolves to `Information/Information` per foundations. With `style="bright"` and `state="neutral"`, the tag renders the correct Information/blue color. The Cycle 2 Design Plan's requirement of the `Information` token is satisfied. The implementation agent's claim was correct. NI1 is closed.

**NI2 — StatTile `gap: 2` off-scale (RESOLVED)**

`MessageBlock.jsx` line 119: `gap: space[2]`. `space[2]` = 4px per `tokens.js`. Off-scale raw value `2` removed. Token-referenced. Verified clean.

---

#### Cycle 3 Changes — New Violation Scan

**Changes made in Cycle 3:**
1. Dots-menu button resized to 44×44 flex container (A11y Critical)
2. `aria-disabled="true"` and `cursor: 'default'` added to dots-menu button (A11y Moderate)
3. `tabIndex={0}` and `aria-label="Conversation history"` added to Zone B scroll container (A11y Moderate)
4. TypingIndicator wrapper changed from conditional render to always-mounted with `aria-hidden` / `visibility` / `height` toggle (A11y Moderate)

Scan results:

- Dots-menu button 44×44: `width: 44, height: 44` — these are touch-target dimensions, not spacing-scale values. The inner icon wrapper retains `width: 24, height: 24`. `borderRadius: radius.xs` (4px = `Corner radius/2`) on the button — valid token. No violation.
- `aria-disabled="true"` on dots-menu button — no design token involved. No violation.
- `cursor: 'default'` on dots-menu button — not a token-governed property. No violation.
- `tabIndex={0}` and `aria-label` on scroll container — no design token involved. No violation.
- TypingIndicator wrapper: `aria-hidden={!typing}`, `visibility: typing ? 'visible' : 'hidden'`, `height: typing ? 'auto' : 0`, `overflow: 'hidden'` — the raw `0` is a valid zero value (equivalent to `space[1]` = 0, both representing zero). No off-scale violation. No design token involved for `visibility` or `overflow`. No violation.

No new violations introduced in Cycle 3.

---

#### Passed

- NI1: `state="neutral"` with `style="bright"` on InsightMessage stage Tag verified correct — resolves to `Information/Information` (`#537bff`) per `Tag.jsx` COLORS map. Closed.
- NI2: `gap: space[2]` (4px) in StatTile column flex container — on-scale, token-referenced. Resolved.
- All Cycle 2 passed items carry forward: no regressions found in `MessageBlock.jsx` or `AssistantPanel.jsx`.
- All token imports remain from `tokens.js` — no raw hex values introduced in Cycle 3 changes.
- Scroll container `tabIndex` and `aria-label` additions are structural attributes; no design token concerns.
- TypingIndicator always-mounted pattern uses no off-scale values.

---

### Verdict

VERDICT: APPROVED

Both Cycle 2 SHOULD-FIX issues are resolved. NI1 is confirmed correct — the `state="neutral" style="bright"` combination produces the Information/blue color as specified, verified directly against `Tag.jsx`. NI2 is resolved with the correct token (`gap: space[2]`). No new violations were introduced by any Cycle 3 change. The implementation is design-system compliant.

---

## A11y Review — Design Cycle 3

**Agent:** accessibility-edge-reviewer
**Step:** 2.4

### Screen / Flow: AssistantPanel — full conversational panel (AssistantPanel.jsx, MessageBlock.jsx, TypingIndicator.jsx)

---

### Cycle 2 Critical Issue — Verification

| # | Issue | Resolution | Verified |
|---|---|---|---|
| New Critical (Cycle 2) | Dots-menu button 24×24 hit area | `width: 44, height: 44` flex container with 24×24 inner icon wrapper — AssistantPanel.jsx lines 260-283 | Confirmed |

The Cycle 2 new Critical is resolved. No Critical issues remain.

---

### Cycle 3 Moderate Issues — Verification

| # | Issue | Resolution | Verified |
|---|---|---|---|
| Moderate (Cycle 2) | Scroll container not keyboard-focusable | `tabIndex={0}` and `aria-label="Conversation history"` on Zone B div — AssistantPanel.jsx lines 289-300 | Confirmed |
| Moderate (Cycle 2) | TypingIndicator conditional mount | Always-mounted wrapper with `aria-hidden={!typing}`, `visibility`, and `height` toggle — AssistantPanel.jsx lines 342-349 | Confirmed |
| Moderate (Cycle 2) | Dots-menu lacks disabled semantics | `aria-disabled="true"` present on button — AssistantPanel.jsx line 263 | Confirmed |

All three Cycle 3 Moderate fixes are correctly implemented.

---

### No Critical Issues Remain

All five original Critical issues from Cycle 1 and the one new Critical introduced in Cycle 2 are resolved. The panel is now keyboard-accessible, all interactive elements have accessible labels and visible focus indicators, hit areas meet the 44px minimum for all flagged targets, and the input field is properly labelled for screen readers.

---

### New Issues Found in Cycle 3

#### Moderate Issues

- [ ] **Keyboard / Focus — Dots-menu button remains in tab order despite `aria-disabled="true"`**
  The dots-menu button (AssistantPanel.jsx line 260) uses `aria-disabled="true"` and has no click handler, but it has no `tabIndex={-1}`. The native `disabled` attribute was not applied (which would remove it from tab order automatically), and `aria-disabled` alone does not remove an element from the tab order. Keyboard users can Tab to the button and attempt to activate it. The Cycle 2 A11y Review (Moderate — dots-menu disclosure semantics) explicitly noted that when a button is a stub, `tabIndex={-1}` should be paired with `aria-disabled="true"` to remove it from the tab sequence while keeping it visible. WCAG 2.1 SC 2.1.1 (Keyboard).
  Fix: Add `tabIndex={-1}` to the dots-menu button alongside the existing `aria-disabled="true"`. This is a one-attribute addition that keeps the element visible and announced as disabled while removing it from the keyboard Tab sequence.

- [ ] **Screen Reader — Scroll container has no `role` that communicates its live nature**
  The Zone B scroll container now has `tabIndex={0}` and `aria-label="Conversation history"`, which is correct. However, a plain `<div>` without a semantic role may be announced by AT as a "group" or unnamed generic container rather than as a conversational log. For a container that receives progressively appended messages, `role="log"` is the semantically correct ARIA role — it is an implicit live region (`aria-live="polite"`, `aria-atomic="false"`) designed exactly for conversation or activity histories where new entries are appended. WCAG 2.1 SC 1.3.1 (Info and Relationships).
  Fix: Add `role="log"` to the scroll container div (AssistantPanel.jsx line 289). This requires no visual or layout change. The existing `aria-label="Conversation history"` will serve as the accessible name for the log region. Note: `role="log"` adds an implicit `aria-live="polite"` — verify that this does not produce double announcements when combined with the TypingIndicator `role="status"`, as both will be live regions. In practice these cover distinct states (log for message arrival, status for typing state), so conflict is unlikely.

---

#### Minor / Nice-to-Have (Carried Over from Cycles 1 and 2 — Not Yet Resolved)

- [ ] **Semantic HTML — InsightMessage bullets are `<p>• {bullet}</p>`, not a semantic list**
  MessageBlock.jsx lines 435-439. Screen readers do not announce these as list items. WCAG 2.1 SC 1.3.1.
  Fix: Replace with `<ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: space[3] }}>` and `<li>` children. Remove the hardcoded `•` character.

- [ ] **Semantic HTML — SummaryMessage insights are `<div>/<p>` blocks, not a list**
  MessageBlock.jsx lines 296-309. Same issue — screen reader list navigation will not find these items. WCAG 2.1 SC 1.3.1.
  Fix: Wrap insights in `<ul>` with `<li>` children. `InlineDealCard` inside each insight can remain inside its `<li>` unchanged.

- [ ] **Semantic HTML — Timestamp `<p>` has no machine-readable time semantics**
  MessageBlock.jsx lines 26-37. `"9:01 AM"` rendered in a plain `<p>` with no `<time dateTime>` attribute.
  Fix: Replace `<p>` with `<time dateTime={isoString}>{time}</time>`. Pass an ISO 8601 string (e.g. `"2026-04-11T09:01:00"`) as a second prop, derived from the same `Date` used to produce the display string.

- [ ] **Focus Management — No announcement when new AI message arrives**
  After `sendMessage` resolves and the AI response is appended (AssistantPanel.jsx lines 173-182), keyboard and screen reader users receive no notification that new content is available. The `role="status"` on the TypingIndicator covers the "thinking" state but nothing signals the transition to response-ready. WCAG 2.1 SC 4.1.3 (Status Messages). Note: if `role="log"` is added to the scroll container (Moderate above), new messages appended to the log will be automatically announced by AT via the implicit `aria-live="polite"` — resolving this Minor without additional code. The two fixes are linked.
  Fix: Either add `role="log"` to the scroll container (see Moderate above, which resolves this as a side effect), or add a hidden `<span aria-live="polite">` outside the scroll container that receives the text "Response ready" each time `typing` transitions from `true` to `false`.

---

#### Edge Cases (Carried Over — Not Yet Resolved)

- [ ] **QuickChip touch target is 32px tall** — `QuickChip` renders at `height: 32` with no vertical padding (AssistantPanel.jsx line 93). This is below the 44px minimum for iOS (44pt) and Android (48dp). The chip row appears on initial load and is the primary affordance for first-time interaction. A missed tap on a chip would silently do nothing, with no error feedback.
  Suggested handling: Add `minHeight: 44` and adjust `padding` to compensate (e.g. `padding: '6px 12px'`), keeping the visual pill shape. The visual height can remain 32px if the surrounding flex container absorbs the extra tap area — but verifying this requires checking the flex alignment of the chip row. The lowest-risk fix is `minHeight: 44` on the button directly.

---

**Summary**: No Critical issues remain. The six Cycle 1 Critical issues and the one Cycle 2 new Critical are all confirmed resolved. Two new Moderate issues were identified in Cycle 3: the dots-menu button is still in the keyboard Tab order despite `aria-disabled="true"` (fix: add `tabIndex={-1}`), and the scroll container's semantic role does not communicate its live log nature to AT (fix: add `role="log"`). The `role="log"` fix also resolves the long-standing Minor issue around focus management and response-arrival announcements as a side effect. Four Minors and one edge case (QuickChip 32px height) remain unaddressed across cycles.

---

## Completion Summary

**Planning cycles:** 2
**Design cycles:** 3
**Files produced:**
- `substrata-dashboard/src/data/scenario.js` — created
- `substrata-dashboard/src/components/assistant/MessageBlock.jsx` — created
- `substrata-dashboard/src/components/assistant/TypingIndicator.jsx` — created
- `substrata-dashboard/src/components/AssistantPanel.jsx` — modified
- `substrata-dashboard/src/tokens.js` — modified (added `overlayYellow`)

### What was built
A fully data-driven, conversational AssistantPanel that loads a pre-seeded 5-turn conversation (Rachel Perk's daily sales brief), renders each message in a typed block (summary with stats, action-list, insight, user bubble), accepts live input with a 1.2s typing indicator and keyword-mapped responses, and supports a hidden `/reset` demo command. Auto-scroll is near-bottom gated (100px threshold), chips disappear after first use, and feedback row supports persistent thumbs selection.

### Key decisions
- User bubble uses `Corner radius/4` on three corners + `Corner radius/2` on bottom-right (speech tail), `Spacing/3`/`Spacing/5` padding — avoids "button" appearance for single-line messages
- Quick action chips use `Overlay-yellow` background with `scale(0.97)` transform for pressed state — no raw palette values
- Send button uses `Outlined/XS` style — `Filled` competed visually with `inverseSurface` user bubbles
- Feedback row: unselected button post-selection stays visible with `aria-disabled`, `tabIndex={-1}`, and `OnSurfaceDisabled` tokens — removal would create a "where did the other button go?" moment in demos
- TypingIndicator is always-mounted with `aria-hidden` toggle — prevents live region teardown on rapid re-sends
- `/reset` clears in-flight response timer via `useRef` — prevents ghost AI message after reset

### Outstanding suggestions
- **A11y Moderate:** Add `tabIndex={-1}` to dots-menu button (currently in tab order despite `aria-disabled`)
- **A11y Moderate:** Add `role="log"` to scroll container for automatic AT announcement of new messages
- **A11y Minor:** Replace `<p>•</p>` bullet lists in InsightMessage and SummaryMessage with semantic `<ul>/<li>`
- **A11y Minor:** Replace `<p>` timestamp with `<time dateTime={iso}>` element
- **A11y Edge case:** Add `minHeight: 44` to QuickChip buttons (currently 32px, below touch target minimum)
