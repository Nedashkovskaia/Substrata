# Substrata — Project Context for AI Assistants

This file is the single source of truth for any LLM working on this codebase.
Read it fully before touching any file.

---

## What Substrata Is

Substrata.me is a **B2B AI sales intelligence platform**. It reads the unspoken
layer of sales conversations — power dynamics, authority, hesitation, emotional
subtext — and surfaces signals that tell sales teams what is *really happening*
in their deals, not just what was said. Tagline: **"Reading Between the Lines."**

It differentiates from Gong, Chorus, Salesken, and Clari Copilot by answering
"what was the human dynamic?" not just "what were the keywords?".

### Product Features
- **SoundWave** — behavioral analysis of calls (tone, turn-taking, pauses, authority)
- **Q for Email** — pre-send email analysis (authority, empathy, competence, clarity)
- **Signals** — deal signal tracking across the relationship lifecycle
- **Temper** — prospect personality profiling from behavioral cues
- **Authority Zone** — visualizes perceived authority over time
- **Relationship Timeline** — health of a relationship with opportunity/problem lenses

Works with: Zoom, Google Meet, Teams, Gmail, Outlook. Integrates with HubSpot.

### Users
- **Primary:** Individual AEs and AMs — use it daily to track signals, prep for
  meetings, diagnose why deals stall
- **Secondary:** Sales managers — team activity, coaching, pipeline visibility
- US-first, European expansion in progress (EU data residency matters)

---

## Repository Layout

```
/Users/Anastasia/Desktop/Substrata/
├── substrata-dashboard/        ← React + Vite frontend
│   ├── src/
│   │   ├── api/client.js       ← All fetch calls — import this, never raw fetch
│   │   ├── tokens.js           ← Design tokens (color, space, radius, elevation)
│   │   ├── App.jsx             ← Root: Sidebar + page router
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── AssistantPanel.jsx
│   │   │   ├── AILearningScore.jsx
│   │   │   ├── assistant/
│   │   │   │   ├── MessageBlock.jsx     ← Renders all AI chat message types
│   │   │   │   └── TypingIndicator.jsx
│   │   │   ├── gmail/
│   │   │   │   ├── GmailChrome.jsx      ← Gmail page wrapper
│   │   │   │   ├── LiveFeedPanel.jsx
│   │   │   │   ├── SubstrataToolbar.jsx
│   │   │   │   ├── SignalRow.jsx
│   │   │   │   └── SignalLogo.jsx
│   │   │   └── ui/
│   │   │       ├── Avatar.jsx
│   │   │       ├── Badge.jsx
│   │   │       ├── Button.jsx
│   │   │       ├── Card.jsx
│   │   │       ├── Checkbox.jsx
│   │   │       ├── Divider.jsx
│   │   │       ├── Hint.jsx
│   │   │       ├── Input.jsx
│   │   │       ├── Logo.jsx
│   │   │       ├── Modal.jsx
│   │   │       ├── Tag.jsx
│   │   │       ├── Toggle.jsx
│   │   │       └── index.js
│   │   ├── data/
│   │   │   ├── testDb.js       ← Client-side test data (7 companies, contacts, emails, meetings)
│   │   │   └── scenario.js     ← Assistant quick-actions and fallback contact data
│   │   └── pages/
│   │       ├── DashboardPage.jsx
│   │       ├── GmailPage.jsx
│   │       └── MeetingDetailPage.jsx
│   ├── public/
│   │   ├── logos/              ← Company SVG logos (40×40 viewBox, rx=8)
│   │   └── icons/              ← UI icons
│   └── .env                    ← VITE_API_URL=http://localhost:8000
│
├── substrata-backend/          ← FastAPI + SQLite backend
│   └── app/
│       ├── main.py             ← App entry, CORS, router mounting
│       ├── database.py         ← SQLAlchemy engine + session
│       ├── models.py           ← All ORM models
│       ├── schemas.py          ← Pydantic request/response schemas
│       ├── seed.py             ← Seeds the SQLite DB from testDb.js data
│       └── routers/
│           ├── users.py        ← GET /api/users/me, /team, /me/analytics
│           ├── pipeline.py     ← GET /api/pipeline
│           ├── companies.py    ← GET /api/companies, /api/companies/{id}
│           ├── meetings.py     ← GET /api/meetings/calendar, /api/meetings/{id}
│           ├── signals.py      ← GET /api/signals, /api/signals/today
│           └── assistant.py    ← POST /api/assistant/message, GET /api/assistant/summary
│
└── Design/
    ├── foundations.md          ← Typography, color tokens, spacing, radius, elevation
    ├── feedback-library.md     ← Inline banners, toasts, validation feedback
    └── components/
        ├── buttons.md
        ├── fields-selectors.md
        ├── tags.md
        ├── avatars-logos.md
        ├── banner-toast.md
        ├── checkbox-radio.md
        ├── iconography.md
        ├── menus.md
        ├── modal.md
        ├── pagination.md
        ├── search.md
        ├── spinner.md
        ├── tabs.md
        ├── textarea.md
        ├── toggle.md
        └── tooltips-hints.md
```

---

## Running the Project

```bash
# Frontend
cd substrata-dashboard
npm run dev
# → http://localhost:5173 (Vite may pick 5174+ if port is in use)

# Backend
cd substrata-backend
source venv/bin/activate
uvicorn app.main:app --reload
# → http://localhost:8000
# → Swagger docs: http://localhost:8000/docs
```

---

## Figma Files

| File | Key | Use |
|------|-----|-----|
| **Dashboard design** | `DZfle1QrXS2YPZHEQaYrgP` | The live dashboard screen — node 24741:90633 |
| **Design Library** | `fOhyNIdIZtAuLOrZxj6f1u` | All tokens, components, icons |

### Key nodes
| Node | ID | Notes |
|------|----|-------|
| Dashboard screen | `24741:90633` (file DZfle1QrXS2YPZHEQaYrgP) | Root reference for layout |
| Sidebar component | `3091:709077` (file DZfle1QrXS2YPZHEQaYrgP) | **Source of truth** — not the concept sidebar |
| Concept sidebar | `24741:90660` | **Do not use** — different icons/structure |
| Tooltip | `2782:10711` (Design Library) | Reference for tooltip appearance |

Figma is connected via MCP (authenticated as ana.n@substrata.me).

---

## API Endpoints

Base URL: `http://localhost:8000`
All calls go through `src/api/client.js` — never use raw fetch in components.

```
GET  /api/users/me                          → current user (name, email, avatar_url, ...)
GET  /api/users/team                        → all team members
GET  /api/users/me/analytics                → ai_learning_score, emails_analyzed, meetings_analyzed

GET  /api/pipeline                          → pipeline snapshot + stage breakdown

GET  /api/companies                         → all companies (query params: stage, owner, risk_level)
GET  /api/companies/{id}                    → single company with contacts, emails, meetings

GET  /api/meetings/calendar                 → calendar events list
PATCH /api/meetings/calendar/{id}/ai-coaching → toggle ai_coaching bool
GET  /api/meetings/{id}                     → full meeting with participants + transcript

GET  /api/signals                           → all signals (paginated, sortable)
GET  /api/signals/today                     → today's signals only
PATCH /api/signals/{id}/read               → mark signal read
PATCH /api/signals/read-all               → mark all signals read

POST /api/assistant/message                 → body: { text: string } → AI chat response
GET  /api/assistant/summary                 → daily summary built from live DB data
```

---

## Database Models (SQLite via SQLAlchemy)

**User** — `id, name, email, title, role (ae|manager|cs|admin), avatar_url, profile_completion_pct, is_current_user`

**Company** — `id (C1–C7), name, industry, logo, stage, deal_value, deal_value_display, owner_id, risk_level (none|low|medium|high), days_since_contact, last_contact`

**Contact** — `id (C1-P1), company_id, name, title, email, side (us|them), avatar_src, avatar_bg`

**EmailThread** — `id (C1-E1), company_id, subject` → has many **EmailMessage** `(from_name, sent_at, body, position)`

**Meeting** — `id (C1-M1), company_id, title, meeting_type, meeting_date, meeting_time, platform, duration_mins` → has many **MeetingParticipant** and **TranscriptLine**

**Signal** — `id (s1...), company_id, company_name, company_logo, event_type, icon_key, event_count, count_variant (high|low|null), timestamp, date_group (Today|Yesterday), is_unread`

**CalendarEvent** — `id, title, event_time, event_date (Today|Tomorrow|Wed Apr 22...), platform, priority (regular|important|routine|follow-up|high), company_id, ai_coaching`

**PipelineSnapshot** → has many **PipelineStage** `(stage_id, label, count, value, wow, trend (up|down))`

**Analytics** — `user_id, emails_analyzed, meetings_analyzed, ai_learning_score (0–100)`

---

## Test Data (testDb.js)

7 companies — each with contacts, email threads, and meeting transcripts:

| ID | Name | Industry | Stage | Value | Risk | Owner |
|----|------|----------|-------|-------|------|-------|
| C1 | Nexarion | SaaS / HR Tech | Negotiations | $94K | low | Rachel |
| C2 | Vanta Labs | FinTech | Discovery | $47K | low | Martin G. |
| C3 | Orion Systems | Enterprise IT | Closed Won | $138K | none | Harry K. |
| C4 | Driftline | Logistics | Closed Lost | $62K | none | Laura P. |
| C5 | Caspian Group | Real Estate Tech | Discovery | $31K | high | Rachel |
| C6 | Meridian Shield | Cybersecurity | Proposal | $78K | medium | Ethan Johnson |
| C7 | Tessera | LegalTech | Qualification | $52K | low | Laura P. |

Substrata team (us-side): Rachel Park (women/65), Martin G. (men/41), Harry K. (men/23), Laura P. (women/31), Ethan Johnson (men/60)

Avatar URLs: `https://randomuser.me/api/portraits/{men|women}/{N}.jpg`
Used portrait numbers — men: 14, 23, 36, 41, 52, 60, 63, 71, 77, 85 / women: 8, 17, 29, 31, 44, 48, 58, 65, 72

---

## Design System

### Single rule: always use tokens

```js
import { color, space, radius, elevation } from '../tokens'
// Never hardcode hex values or pixel values in components
```

### Typography

**Font:** Poppins — single typeface across the entire product.

| Style | Size | Line-height | Weight |
|-------|------|-------------|--------|
| Title Bold Large | 24px | 36px | 600 |
| Title Bold Medium | 16px | 28px | 600 |
| Title Bold Small | 14px | 24px | 600 |
| Body Large | 16px | 28px | 400 |
| Body Medium | 14px | 24px | 400 |
| Body Small | 12px | 20px | 400 |
| Label Large | 14px | 24px | 400 |
| Label Medium | 12px | 16px | 400 |
| Label Small | 10px | 16px | 400 |

### Color Tokens (from `tokens.js`)

```js
color.primary          // #ffb200  Brand-50   — CTA, active states, OutlineActive
color.secondary        // #ff6325  Orange-50
color.attention        // #f0384a  Red-50     — error, urgent
color.success          // #10b981  Green-50   — positive
color.info             // #537bff  Blue-50    — link, info
color.accent           // #5243fa  Purple-50  — us-side avatar ring
color.indicate         // #ee72a3  Pink-50    — their-side avatar ring

color.surface          // #ffffff
color.surfaceVariant   // #f5f7fa  Neutral-5  — subtle backgrounds
color.inverseSurface   // #18222f  Neutral-80 — user chat bubble

color.onSurface        // #070b12  Neutral-90 — primary text
color.onSurfaceVariant // #646f87  Neutral-50 — secondary text
color.onSurfaceDisabled// #95a1b6  Neutral-40 — disabled
color.onBackground     // #070b12
color.onBackgroundVariant // #44536a Neutral-60
color.onInverseSurface // #ffffff

color.outline          // #e3e7ed  Neutral-20 — borders
color.outlineActive    // #ffb200  Brand-50   — focus rings

// Containers (tinted backgrounds for semantic states)
color.primaryContainer        // #fffcf5  Brand-0
color.onPrimaryContainer      // #ad6e00  Brand-70
color.secondaryContainer      // #fff7f5  Orange-0
color.onSecondaryContainer    // #da4207  Orange-70
color.attentionContainer      // #fff5f6  Red-0
color.onAttentionContainer    // #b40d1e  Red-70
color.successContainer        // #f6fefa  Green-0
color.onSuccessContainer      // #047857  Green-70
color.infoContainer           // #f5f7ff  Blue-0
color.onInfoContainer         // #2244b3  Blue-70
color.accentContainer         // #f6f5ff  Purple-0
color.onAccentContainer       // #271ba4  Purple-70

color.overlayYellow    // #fff3d6  Brand-10 — chip hover background
```

### Spacing (`space[N]`)

| Token | Value |
|-------|-------|
| space[1] | 0px |
| space[2] | 4px |
| space[3] | 8px |
| space[4] | 12px |
| space[5] | 16px |
| space[6] | 20px |
| space[7] | 24px |
| space[8] | 32px |
| space[9] | 40px |
| space[10] | 48px |

### Corner Radius (`radius.*`)

| Token | Value | Use |
|-------|-------|-----|
| radius.xs | 4px | Corner radius/2 — small elements |
| radius.sm | 8px | Corner radius/3 — cards, inputs |
| radius.md | 12px | Corner radius/4 — panels, modals |
| radius.lg | 16px | Corner radius/5 |
| radius.full | 1000px | Pills, avatar rings |

### Elevation (`elevation[N]`)

Shadow base color: Neutral-50 `#646f87`

| Level | CSS |
|-------|-----|
| elevation[0] | none |
| elevation[1] | 0px 1px 2px rgba(100,111,135,.10), 0px 1px 3px rgba(100,111,135,.16) |
| elevation[2] | 0px 2px 6px rgba(100,111,135,.10), 0px 4px 12px rgba(100,111,135,.16) |
| elevation[3] | 0px 4px 16px rgba(100,111,135,.12), 0px 12px 32px rgba(100,111,135,.20) |
| elevation[4] | 0px 8px 24px rgba(100,111,135,.14), 0px 20px 48px rgba(100,111,135,.24) |

---

## Sidebar Rules (critical — do not deviate)

Source of truth: Figma component node `3091:709077` in file `DZfle1QrXS2YPZHEQaYrgP`.
**Do not use** the concept sidebar node `24741:90660`.

- Background: `#070b12`, width: `72px`
- Padding: `pt-16 pb-32 px-16`
- Gap between sections: `40px`
- Nav item pill: `gap:0, padding:8px, border-radius:1000px` → 40×40px
- Active state: filled icon variant, **no background highlight**
- Hover state: `bg-[#44536a]` pill + tooltip

Every icon is a 24×24px container with an absolutely-positioned inner div using
**percentage-based insets** — not uniform padding. Per-icon insets from Figma:

| Icon | Insets |
|------|--------|
| home (active/filled) | top 8.34%, right 8.33%, bottom 8.33%, left 8.33% |
| relationship-list | 8.33% all sides |
| video-camera | top/bottom 20.83%, left/right 8.33% |
| graph-two | 8.33% all sides |
| team-stats | top 8.33%, right 8.33%, bottom 12.5%, left 8.33% |
| apps | 8.33% all sides |
| settings | 8.33% all sides |
| fire-3 | top 8.33%, right 14.58%, bottom 8.33%, left 12.5% |
| compas | top 8.62%, right 8.06%, bottom 8.06%, left 8.62% |
| logo-updated | top/bottom 16.67%, left/right 8.33% |
| help | top 12.5%, right 8.33%, bottom 14.58%, left 8.33% |

Tooltip (Design Library node `2782:10711`):
- `bg-[#18222f]`, `border border-[#44536a]`, `rounded-[8px]`, `px-16 py-12`
- Poppins Regular 12px / 20px line-height / white / nowrap
- Left-pointing CSS arrow at `left: -8px`, centered vertically
- Arrow: outer `#44536a` (8px), inner `#18222f` (7px)
- Position: `calc(100% + 20px)` from pill right edge

---

## GmailChrome Layout Rule

The SubstrataToolbar + panels (LiveFeedPanel) must use **`flex-start` + `position: relative`** on the toolbar row — never `position: fixed` or right-aligned positioning. This ensures the panels sit in document flow alongside the toolbar, not floating over page content.

---

## Assistant Message Types

`MessageBlock.jsx` renders four types based on `msg.type`:

| Type | When used |
|------|-----------|
| `summary` | Turn 0 — daily pipeline snapshot with stats tiles + insight bullets |
| `text` | Standard AI responses — paragraphs array, optional `{label, body}` objects |
| `action-list` | Priority lists — ranked items with urgency tags (urgent/high/medium/positive) |
| `insight` | Deal deep-dives — metadata row + sections with bullets and body text |

Every assistant message from the API includes a `ctaActions: [{label, value}]` array.
`MessageBlock` renders these as pill buttons below each message. Buttons disappear after
one is clicked (local `used` state) and call `onAction(value)` → `sendMessage(value)` in `AssistantPanel`.

---

## Code Conventions

- **Style:** Inline styles using token values — no CSS files, no Tailwind in components (Tailwind used only in Sidebar.jsx)
- **Tokens:** Always `import { color, space, radius, elevation } from '../tokens'`
- **No hardcoded hex values** anywhere in component files
- **No arbitrary pixel values** that aren't on the spacing/radius scale
- **Component width:** Never use fixed widths that break at different panel sizes — use `flex: 1`, `minWidth: 0`, `flexWrap`
- **API calls:** Always through `src/api/client.js` — never raw `fetch` in components
- **Avatar URLs:** Substrata team uses `#5243fa` ring / their-side uses `#ee72a3` ring
- **Logo SVGs:** 40×40 viewBox, `<rect width="40" height="40" rx="8" fill="{brand-color}"/>`, white icon shapes on top

---

## Design Document Links

All design docs live in `/Users/Anastasia/Desktop/Substrata/Design/`:

- `foundations.md` — typography, color, spacing, radius, elevation (full token tables)
- `feedback-library.md` — inline banners, toasts, validation patterns
- `components/buttons.md` — Button variants, sizes, states
- `components/tags.md` — Tag component (size xs/s/m, style light/bright, state neutral/success/error/warning)
- `components/avatars-logos.md` — Avatar and Logo component specs
- `components/fields-selectors.md` — Input, Select specs
- `components/banner-toast.md` — Banner/Toast patterns
- `components/modal.md` — Modal specs
- `components/tabs.md` — Tab component
- `components/toggle.md` — Toggle/Switch
- `components/checkbox-radio.md` — Checkbox and Radio
- `components/tooltips-hints.md` — Tooltip and Hint specs
- `components/iconography.md` — Icon usage rules
- `components/menus.md` — Dropdown menu specs
- `components/spinner.md` — Loading spinner
- `components/search.md` — Search field
- `components/textarea.md` — Textarea
- `components/pagination.md` — Pagination

Before designing or implementing any component, check if a doc exists. If it does, read it — it overrides general assumptions.
