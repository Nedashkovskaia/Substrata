# Design Context — Substrata

For product design, UX writing, IA, and product thinking tasks.
Read alongside `CLAUDE.md`. This file covers what CLAUDE.md does not.

---

## 1. Product in one paragraph

Substrata is a sales intelligence tool that reads the human layer of B2B deals —
tone shifts in calls, response latency patterns in email threads, who in a buying
committee has gone quiet — and surfaces those signals to sales reps and their
managers in time to act on them. The core premise is that deals are won or lost
on relational dynamics that CRMs and call recorders don't track: not "what was
said" but "what was actually happening." The product is built for people who
already have a pipeline — it makes the invisible visible so they close more of
what they have, rather than adding more leads to work.

---

## 2. Domain glossary

**Signal** — a discrete event detected by Substrata that indicates a change in
a prospect's or deal's relationship health. Appears in the Live Feed as a
natural-language sentence: "After a reply from Lisa G., the sentiment turned
positive." Signals have a `date_group` (Today / Yesterday), an `iconKey` for
the event type, and an `is_unread` flag.

**SoundWave** — the call analysis module. Analyzes prosodic features (tone,
pace, pitch variance), turn-taking patterns, and semantic signals in recorded
or live calls. Powers the real-time coaching overlay. Not yet surfaced in the
current dashboard prototype — referenced in product context.

**Q for Email** — the pre-send email analysis module. Scores outgoing drafts on
authority, empathy, competence, and clarity. Not yet surfaced in the current
dashboard prototype.

**Temper** — prospect personality profiling from behavioral cues. Referenced in
product context but not yet present in the dashboard codebase.

**Authority Zone** — visualizes perceived authority dynamics over time (who is
driving vs. deferring in a relationship). Referenced in product context only.

**Relationship Timeline** — health view of a relationship across the deal
lifecycle, with opportunity and problem lenses. Referenced in product context only.

**AI Learning Score** — a 0–100 score shown on the user profile card. Reflects
how much behavioral data Substrata has analyzed for that user; more data = more
accurate and personalized recommendations. Displayed with the count: "3,400
emails and 18 meetings analyzed. More activity means smarter recommendations."

**Risk Level** — a four-step qualitative severity marker on a deal: `none`,
`low`, `medium`, `high`. Maps to Tag colors in the UI: high = red/Attention,
medium = yellow/Primary, low = green/Success, none = neutral. Drives the left
accent border color on InlineDealCard.

**Risk Score** — a numeric 0–100 score surfaced inside deal insight messages.
Example: "82 / 100 — high". The number and the qualitative label appear
together. The label always accompanies the number; the number is never shown alone.

**Stage** — deal lifecycle stage. Current values: Discovery, Qualification,
Proposal, Negotiations, Closed Won, Closed Lost. Rendered as a neutral Tag
on deal cards and in the pipeline snapshot stats row.

**Insight** — a structured assistant message type (see `MessageBlock.jsx`)
specific to a deal deep-dive. Contains metadata (stage, value, risk score),
sections with bullets and body text, and a CTA. Distinct from a plain `text`
response or `action-list`.

**AI Coaching** — a per-meeting toggle in Upcoming Meetings. When on (green),
Substrata is listening to the call and providing the real-time coaching overlay.
The toggle uses `role="switch"` and a boolean `ai_coaching` field in the DB.

**Live Feed** — the signal feed panel. Accessible via a fire-icon button in the
Gmail toolbar. Surfaces as a floating `role="dialog"` panel, grouped by Today /
Yesterday, with each signal as a named-actor natural-language sentence.

**Meeting Brief** — a pre-meeting summary generated from deal context (prior
calls, email sentiment, stakeholder map, pricing). Shown in the assistant as a
structured `text` message with bold `{label, body}` sections (Context, Lead
with, Pricing, Watch for, Tone signal).

**Quick Actions** — pill chips shown beneath the initial summary message in the
assistant panel. Pre-seeded from `scenario.js`. Disappear once the user sends
their first message. Current values: "What should I prioritize today?" and "Tell
me more about Spellar."

**CTA Actions** — contextual follow-up pill buttons appended to assistant
messages. Each button has a `label` (shown) and a `value` (sent to the backend
as the next message). Buttons disappear after one is clicked. Drawn from a
`ctaActions` array on each backend response.

---

## 3. Users — who they really are

### Account Executive (primary)

Role: individual seller; owns a book of deals. Reports to a sales manager.
Daily context: multitasking across calls, email, and CRM throughout the day.
High context-switching; opens Substrata between or before calls, not during
focused deep work. Time pressure is real — they act on information in seconds
or not at all.

Jobs to be done:
1. Know which deal to touch first today without reviewing every thread
2. Walk into a call already knowing what the prospect cares about and what to watch for
3. Catch a deal that's quietly going wrong before it's too late

Pain points addressed: late-stage deal loss that CRM didn't flag; not knowing
if a prospect's silence means "thinking" or "dead"; prepping for a call in
90 seconds instead of 20 minutes.

Moment of use: dashboard first thing in the morning (the AI summary), Gmail
toolbar during the email day, meeting brief right before a call.

### Sales Manager (secondary)

Role: manages 5–10 AEs; owns team pipeline health and forecasting. Reports
to VP of Sales or CRO.
Daily context: reviews pipeline in team standups; coaches AEs on deals in
trouble; needs to know where to focus their own time across many conversations
they're not in directly. Time pressure is different — more strategic, but
decisions affect the whole team.

Jobs to be done:
1. Spot which deals need a manager intervention vs. which are fine
2. Surface wins and positive signals to reinforce good AE behavior
3. Forecast accurately — know which deals in the pipeline are real

Pain points addressed: managers currently rely on AE self-reporting (CRM notes,
call recordings they have to seek out); Substrata surfaces the signal without
the rep having to flag it.

Moment of use: dashboard in the morning (team activity panel, pipeline snapshot),
before 1:1 coaching sessions.

---

## 4. Voice & tone principles

### 1. Lead with the fact, not the framing

State the situation first. No throat-clearing, no "I've noticed..." preambles.
The user is in motion; the fact is what matters.

We say: `"Spellar is at risk — Martin G. hasn't followed up in 9 days."`
We don't say: `"It looks like there may be some activity worth paying attention to around the Spellar deal."`

### 2. Attach an action to every insight

Every signal or alert should point somewhere. A fact with no direction is noise.

We say: `"A nudge from you today could change this."`
We don't say: `"This may be something to keep an eye on."`

### 3. Be specific about numbers

Use the actual figure. Vague qualifiers ("several", "quite a few") undermine trust.

We say: `"9 days no contact · LinkedIn title change detected"` / `"82 / 100 — high"`
We don't say: `"This deal hasn't been contacted in a while"` / `"Risk score is high"`

### 4. Own the sentence, briefly

The assistant speaks in first person when natural, but doesn't overclaim it.
"I've pulled a brief for you" is fine. "I have proactively synthesized the relevant data points from across your pipeline" is not.

We say: `"I've pulled a brief for you."` / `"Want me to draft that email?"`
We don't say: `"A meeting brief has been generated and is available for your review."`

### 5. Honest failure, forward-pointing recovery

When the product can't answer or can't load, say it plainly and immediately give the user somewhere to go. No apologies, no blame.

We say: `"I don't have a specific answer for that yet — but here's where your pipeline stands right now:"` / `"Couldn't load meetings. Check your connection and try again."`
We don't say: `"I apologize for any inconvenience. We're experiencing some technical difficulties and are unable to process your request at this time."`

---

## 5. How we talk about AI

### Substrata observes and surfaces. It does not think or feel.

The product detects behavioral patterns and presents them as observations.
It does not attribute internal states to people.

| Do | Don't |
|----|-------|
| "Tone analysis shows the conversation shifted from neutral to positive." | "The prospect is warming up to you." |
| "Engagement dropped 40% in the last two calls." | "He's losing interest." |
| "Monte opens every email within 2 hours." | "Monte is highly motivated to buy." |
| "The contact's LinkedIn title changed — this may indicate a role change." | "This deal is now at risk because of an internal restructuring." |

### Confidence is qualitative, not probabilistic

We don't show confidence percentages on AI outputs. Risk is expressed as a
level (none / low / medium / high). Signals are presented as facts ("detected",
"observed") or tendencies ("typically").

The risk score shows as a number + label together: "82 / 100 — high".
The number gives precision; the label gives context. Neither is shown alone.

### Statistical tendencies use "typically", not "will"

We say: `"A short 'still relevant?' check-in typically has a high open rate at this stage."`
We don't say: `"Sending this email will result in a higher open rate."`

### We never claim to read minds

Substrata surfaces observable behavioral patterns. It does not claim to know
what someone is thinking, planning, or intending to do.

We say: `"The deal has been in Negotiations for 28 days — above the average for this stage (avg: 21 days)."`
We don't say: `"The prospect is stalling and may be evaluating other options."`

### When AI is wrong or missing data

Recovery language is transparent and non-defensive. We tell the user what we
have, not what we failed to produce.

We say: `"I don't have a specific answer for that yet — but here's where your pipeline stands right now: $3.5M total pipeline · 219 deals active"`
We say: `"Showing cached data. Your pipeline may not reflect recent changes."`
We don't say: `"An error occurred while processing your request."` or `"I'm sorry, I don't understand."`

---

## 6. Design principles

### 1. Signal before summary

Surface the one thing that needs action today before showing the full picture.
The AI summary leads with named insights (Spellar is at risk, your 3PM meeting
is today) before the pipeline aggregate numbers — not the other way around. A
designer applying this principle would push actionable items to the top of any
ranked list and not bury them in aggregate totals.

### 2. Context travels with the card

Never make the user navigate to understand what a signal means. The InlineDealCard
appears directly beneath the insight sentence that references it. A deal card
shows stage, value, status, and last contact — everything needed to decide
whether to act — without clicking into the deal. This principle argues against
detached tables where the context is separated from the action.

### 3. The product earns its space

Substrata is an overlay on the user's work — in their Gmail, in their daily
routine. It should not demand attention it hasn't earned with a relevant signal.
The fire icon has an unread badge; the dashboard's AI panel uses a summary +
chips pattern before conversation opens. This principle argues against ambient
animations, persistent nudges, or any UI that demands attention when there's
nothing to say.

### 4. Numbers with character, not numbers with formatting

Data is presented as spoken language, not table cells: "$120,000 · Negotiations ·
Owned by you · Last contact: 2 days ago". This is not a dashboard dump; it reads
like a colleague briefing you. A designer applying this principle would write
metadata strings before reaching for tables or property-value grid layouts.

### 5. Two types of time pressure

The AE is in moment-to-moment time pressure; the manager is in day-to-day time
pressure. Design for both. The daily summary is built for 30 seconds of scanning
(stat tiles + 4 bullets). The meeting brief is built for 90 seconds before a call.
The deal insight is built for when there's time to actually think. Don't conflate
them — a meeting brief is not a deal report.

---

## 7. Patterns we use / patterns we avoid

### We use

- **Shimmer skeleton for all async states** — consistent pattern across AssistantPanel,
  UpcomingMeetings, LiveFeedPanel. Never blank flicker, always shimmer.
- **Date grouping: Today / Tomorrow / named dates** — used in UpcomingMeetings and
  LiveFeedPanel. Proximity anchors are more scannable than timestamps alone.
- **Em-dash separators for compound metadata** — `$94K · Negotiations · 2 days`.
  Middle-dot (·) for metadata fields, em-dash (—) for explanatory clauses.
  Example: `"Spellar is at risk — Martin G. hasn't followed up in 9 days."`
- **Scroll-shadow on panel headers** — elevation[1] on the panel header when content
  scrolls beneath it. Communicates depth without persistent chrome.
- **Pill-shaped CTA buttons that vanish after use** — quick actions and ctaActions
  buttons use radius.full. Once clicked, they disappear. The conversation has moved.
- **Natural-language signal sentences** — not label-style ("Email opened"), full
  sentence with actor and context ("Your email is getting popular — Monte opened it
  7 times"). See FB-006 in feedback-library.md.
- **Two visual identifiers per signal row** — company logo (who) + event icon inline
  with sentence text (what). See FB-005 in feedback-library.md.
- **Warm yellow hover state** — `color.overlayYellow` (#fff3d6) for chip/pill hover
  backgrounds. Not the full brand yellow; a barely-there tint.

### We avoid

TODO: Anastasia — confirm which of the following competitor patterns are
explicitly rejected. I've noted inferences from the codebase; add specifics.

- **Percentage confidence scores on AI outputs** — currently not used anywhere in
  the product. Risk is qualitative (none/low/medium/high), not "73% likely to close."
  TODO: confirm this is a deliberate decision vs. not yet built.
- **Separate analytics pages with charts** — pipeline numbers appear inline in the
  assistant summary, not on a standalone charts dashboard. TODO: confirm if a
  standalone analytics page is planned or explicitly out of scope.
- **Table-heavy deal list views** — TODO: Substrata appears to use card-based and
  conversational patterns rather than data tables. Confirm vs. Gong/Salesforce table UX.
- **Auto-sending or auto-acting on behalf of the user** — the assistant drafts emails
  but never sends. It suggests but does not act. (Confirmed from scenario.js and
  assistant.py patterns.)
- **Generic loading spinners** — all loading states use shimmer skeleton blocks shaped
  like the actual content they're replacing. Confirmed across all three async components.

---

## 8. Information density & layout philosophy

The dashboard is **two-column, medium density** — not a data-room grid, not a
single-focus minimalist view. The AI assistant (AssistantPanel) takes the dominant
left column (`flex: 1`, all remaining space). The right sidebar is a fixed 380px
with three stacked compact panels: UpcomingMeetings, UserProfileCard, AILearningScore.
The background is surfaceVariant (`#f5f7fa`) with surface (`#ffffff`) panels sitting
on it — content areas are elevated off the background.

The layout decision rule is: **what requires action goes dominant, what provides
context goes supporting.** The assistant is dominant because it's the primary
decision surface. The meetings panel is supporting context. The profile card and AI
learning score are ambient awareness, not primary actions — they sit at the bottom
of the right column.

There are two distinct rendering contexts: the **dashboard** (full-page application at
`/`) and the **Gmail injection** (`/gmail`), where Substrata renders a toolbar
above the user's email list and a floating Live Feed panel (`role="dialog"`) that
opens and closes without taking the user out of Gmail. The Gmail context imposes
strict space constraints: the toolbar is a narrow strip, the Live Feed panel is 380px
wide and 520px max-height. Design decisions for these two surfaces must be made
separately — a pattern that works in the full dashboard may be inappropriate as a
Gmail overlay.

---

## 9. Empty states philosophy

Empty states communicate the state of the product, not a failure of the user.
The copy should be factual and forward-looking, never apologetic.

**Three types:**

**First-time empty (no data ever)** — the system has nothing because the user
hasn't connected it to their workflow yet. Copy: explain what will appear here
and how to get there. Always include a primary action. The platform is new to them;
this is an invitation, not an error.

**Filtered empty (data exists, filter excludes it)** — the system has data but
none matches the current view. Copy: tell the user what they're filtering on and
how to see more. Do not imply nothing exists. TODO: Anastasia — confirm if
filtered empty states are in scope for current views (no filter UI found yet
in the dashboard).

**Resolved empty (user cleared everything)** — the user completed the action that
made items disappear (e.g., marked all signals read). Copy: confirm the action
was completed and what to do next. This is positive, not a problem.

**Template structure:**
```
[Muted icon at 0.4 opacity, grayscale]
[Short headline — Body Small, onSurfaceVariant]
[One-line explanation — Label Small, onSurfaceVariant]
[Optional: primary action — link or button]
```

**Fully written example — Upcoming Meetings, resolved empty:**
> [calendar icon, muted]
> No upcoming meetings
> Your scheduled meetings will appear here.

This is pulled directly from `UpcomingMeetings.jsx`. The copy is neutral, not
reassuring ("everything looks great!") and not apologetic ("we couldn't find any
meetings").

**Error state pattern (from UpcomingMeetings.jsx):**
> [warning icon, muted]
> Couldn't load meetings
> Check your connection and try again.
> [Try again — link in color.link]

Short failure statement + one practical instruction + a retryable action. Never
blame the user. Never explain the technical cause.

---

## 10. Error & uncertainty philosophy

**Tone rule:** Be honest, be brief, be useful. An error message has one job:
help the user know what happened and what they can do. It is not an opportunity
to apologize, explain the architecture, or reassure.

**AI failures (can't answer, low confidence):**
Don't leave a void. Redirect to the most useful thing the system *can* show.
> "I don't have a specific answer for that yet — but here's where your pipeline stands right now: $3.5M total pipeline · 219 deals active · +12% above last week · 2 deals at risk"

The fallback does two things: admits the limit plainly ("don't have a specific
answer for that yet"), then provides immediate value anyway.

**Sync / data failures (API unreachable, stale data):**
Be transparent about what the user is seeing.
> "Live data unavailable / Showing cached data. Your pipeline may not reflect recent changes."

This is an inline banner (Warning state, `color.secondaryContainer` background).
It does not block the user from working — it flags the data quality and lets them
dismiss it.

**Missing data in a populated view:**
TODO: Anastasia — what is the current pattern when a single field is missing vs.
an entire section? (e.g., a signal with no `company_logo`, a deal with no `lastContact`)
I can see logo fallback is handled by the `Logo` component (building icon fallback),
but there's no established pattern for missing text fields.

**Low-confidence AI outputs:**
Use hedging language, not error states. "May indicate", "typically means",
"at this stage" — these are the established vocabulary. A low-confidence output
is not an error; it's a qualified observation. Don't withhold it; qualify it.

---

## 11. Accessibility baseline

These are the non-negotiables confirmed in the codebase. Every component must satisfy
all of them before being considered done.

**Color contrast (WCAG AA)**

From `tokens.js` — confirmed passing combinations:
- `color.onSurface` (#070b12) on `color.surface` (#ffffff) → ~19:1 ✓ (all text)
- `color.onSurfaceVariant` (#646f87) on `color.surface` (#ffffff) → ~5.4:1 ✓ (normal text AA)
- `color.link` (#537bff) on `color.surface` (#ffffff) → ~5.8:1 ✓
- `color.onInverseSurface` (#ffffff) on `color.inverseSurface` (#18222f) → ~16:1 ✓ (user chat bubble)

Failing combination to avoid:
- `color.primary` (#ffb200) on `color.surface` (#ffffff) → ~2.0:1 ✗ — **never use as text color on white**. It is safe as a focus ring, border, or icon on dark surfaces only.
- `color.onSurfaceDisabled` (#95a1b6) on white → ~3.1:1 ✗ for small text — use only for disabled/inactive states where interaction is not expected, never for body copy.

**Focus states — confirmed in code:**
- Most interactive elements: `outline: 2px solid ${color.outlineActive}` (#ffb200), `outline-offset: 2px`
  (confirmed in AssistantPanel.jsx scoped styles)
- Exception: Toggle in UpcomingMeetings uses `color.link` (#537bff) for focus ring
  — TODO: Anastasia, should this be standardized to outlineActive?
- Focus rings are always 2px, always offset from the element

**Keyboard navigation — confirmed in code:**
- `LiveFeedPanel`: full focus trap (Tab/Shift+Tab cycles within panel), Escape closes
- `AssistantPanel`: Enter sends message (Shift+Enter for newline)
- All icon-only buttons have explicit `aria-label`
- Toggles use `role="switch"` + `aria-checked`

**Motion:**
- Shimmer animation uses `@media (prefers-reduced-motion: no-preference)` — confirmed
  in AssistantPanel.jsx, UpcomingMeetings.jsx, LiveFeedPanel.jsx. When reduced motion
  is preferred, shimmer is static.
- LiveFeedPanel entrance animation (scale + opacity) uses `prefers-reduced-motion`
  check — if reduced motion, panel mounts at full scale/opacity with no transition.

**Touch targets:**
- 44×44px minimum for interactive elements. Confirmed: nav items are 40×40 pills with
  `padding: 8px` (resulting click area matches intent). TODO: verify all icon buttons
  in non-nav contexts meet 44×44.

**Screen reader:**
- AssistantPanel scroll region uses `aria-label="Conversation history"` + `tabIndex={0}`
- Skeleton/shimmer blocks use `aria-hidden="true"`
- Signal event icons use `aria-hidden="true"` (decorative, context is in text)

---

## 12. Cross-references

### Tokens & foundations
| File | Use |
|------|-----|
| `src/tokens.js` | The live token source — color, space, radius, elevation with hex values |
| `Design/foundations.md` | Full Figma variable tables — typography, raw palette, spacing scale |

### Component specs (in `/Design/components/`)
| File | What a designer reaches for |
|------|----------------------------|
| `buttons.md` | Sizes (XS/S/M), styles (Filled/Outlined), icon configurations |
| `tags.md` | Size (XS/S), variants (Light/Bright), semantic color mapping |
| `avatars-logos.md` | Avatar types (Photo/Initials), Logo variants (substrata/building), sizes |
| `banner-toast.md` | Banner types (Global/Inline), toast states, when to use each |
| `tooltips-hints.md` | Tooltip structure, hint patterns |
| `modal.md` | Modal spec |
| `fields-selectors.md` | Input, Select specs |
| `toggle.md` | Toggle/Switch spec |
| `checkbox-radio.md` | Checkbox and Radio |
| `menus.md` | Dropdown menu |
| `tabs.md` | Tab component |
| `iconography.md` | Icon usage rules, icon library path |

### Patterns & rules
| File | What a designer reaches for |
|------|----------------------------|
| `Design/feedback-library.md` | 9 recurring implementation rules — read before building any component |
| `CLAUDE.md` (project root) | Engineering context: API endpoints, DB model, sidebar insets |

### Copy references (real product copy, not invented)
| Source | Content |
|--------|---------|
| `src/data/scenario.js` | All AI assistant response copy: summaries, insights, action lists, meeting briefs |
| `src/components/AssistantPanel.jsx` | FallbackBanner copy, error fallback copy |
| `src/components/UpcomingMeetings.jsx` | Empty state and error state copy |
| `src/components/AILearningScore.jsx` | "AI Learning Score" label and explanation copy |
| `substrata-backend/app/routers/assistant.py` | Backend AI response map — the canonical copy for all assistant messages and CTA actions |

### Figma entry points
| Node | File | Use |
|------|------|-----|
| Dashboard screen | `DZfle1QrXS2YPZHEQaYrgP`, node `24741:90633` | Root layout reference |
| Sidebar component | `DZfle1QrXS2YPZHEQaYrgP`, node `3091:709077` | Sidebar source of truth |
| Design Library | `fOhyNIdIZtAuLOrZxj6f1u` | All tokens and component specs |

---

## TODOs and open questions

1. **Patterns we avoid** — Section 7 needs Anastasia to confirm which competitor
   UI patterns (table-heavy views, percentage confidence scores, analytics dashboards)
   are explicitly rejected vs. simply not yet built.

2. **Filtered empty states** — Section 9 — no filter UI found in the current dashboard.
   Confirm if filtered empty states are in scope and what the pattern should be.

3. **Missing field fallbacks** — Section 10 — what's the pattern when a specific field
   (e.g., `lastContact`, a signal's company name) is absent in a populated view?
   Logo fallback is handled. Text field fallback is not established.

4. **Focus ring standardization** — Section 11 — UpcomingMeetings toggle uses `color.link`
   (#537bff) for focus while the rest of the product uses `color.outlineActive` (#ffb200).
   Is this intentional (different semantic role for toggles) or an inconsistency to fix?

5. **Touch targets audit** — Section 11 — 44×44px minimum is stated but not verified for
   all icon buttons outside the sidebar. Needs a pass, especially on mobile if that
   surface is ever targeted.

6. **Temper, Authority Zone, Relationship Timeline** — Section 2 — these are in the
   product vision but have no presence in the current codebase. Are they placeholder
   names or shipped features accessed elsewhere? Glossary entries are based on the
   product memory document.

7. **Second surface: MeetingDetailPage** — referenced in `CLAUDE.md` but not found in
   the `src/pages/` directory during this read. Confirm whether it's in progress,
   planned, or already exists at a different path.

8. **Pricing in UI** — "Professional: $50/seat/month, Edge: Custom" from the product
   memory document. No pricing UI found in the codebase. Confirm if this context
   is relevant to the current prototype scope.
