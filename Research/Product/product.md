# Substrata Product Context

*Master context document. Synthesizes all product, user, extension, funnel, and design system
research. Use this as the primary context file for design and copy work on Substrata.*

---

## What Substrata Is

**Browser-based AI sales intelligence platform.** Decodes the behavioral and psychological
layer of B2B deals — what's happening underneath the words in calls and emails.

**Positioning:** "Agentic AI deal strategist" — not a passive recording tool, but an active
layer that surfaces hidden signals and tells you what to do next.

**Core promise:** See what others miss. Read between the lines. Win more.

**Science:** Built on **Social Signal Processing (SSP)** — a computer science field that
analyzes human communication signals across multiple channels simultaneously (verbal,
nonverbal, timing, prosodic). Backed by an academic advisory board (University of Glasgow,
Hebrew University/Stanford, Reichman University). This is applied research, not "AI
guessing feelings" — a trust signal worth surfacing in UX.

**Founders:** Ori Zuckerman (CEO), Baruchi Har-Lev (CTO), Eran Yessodi (CPO). Based in Israel.

**Integrations:** Zoom, Teams, Google Meet, Gmail, Outlook, HubSpot.

---

## Users

### Primary: Individual B2B Dealmakers
Account Executives (AEs), Account Managers (AMs). Use the product daily as an active
working tool — not occasionally. Track and analyze behavioral signals and prospect behavior
across the full deal lifecycle.

**Context:**
- Definitely use CRM (HubSpot confirmed)
- Familiar with competitors (Gong, Chorus) — have a baseline for what AI tools should do
- Deal types: both short mid-market and long enterprise deal cycles
- Market: US first, European second

**Day in the product:**

| Moment | What they do | Feature |
|---|---|---|
| Before a meeting | Review relationship summary + prospect personality | Relationship Overview + Temper |
| Before sending an email | Simulate how draft will land | Email Analysis — Send Simulation |
| After a call | Review behavioral breakdown of the meeting | Online Meeting Analysis |
| After receiving a reply | Check incoming email for signals and intent | Email Analysis — Inline |
| Pipeline check | Scan all relationships for status changes | My Relationships + Live Feed |
| Stakeholder update | Share meeting analysis with manager | Sharing Mechanism |
| Weekly review | Check authority trends, deal momentum | Performance Q + Relationship Overview |

**Hook:** Meeting analysis + email tracking together. First "aha" moment: seeing signals they
couldn't see before.

**Primary objection:** "Show me it actually works." Proof is the barrier — not price, not fit.

**Biggest need:** Understand why deals fail + what to focus on next.

### Secondary: Revenue Leaders / Managers
Sales managers and team leads. Use team-level views (Team Q) to see rep activity, coaching
opportunities, pipeline health. Same product, broader lens.

---

## Platform Pages

### Live (shipped)

| Page | Description |
|---|---|
| My Relationships | Main landing page. List of all tracked accounts. |
| Relationship Overview | Detail page for a specific account. Notes, Events, Members tabs. |
| Timeline + Relationship Overview | Visual relationship timeline + AI narrative overview. |
| My Meetings | List and management of all meetings. |
| Email Analysis | Email inbox analysis. Authority Zone. Draft simulation. |
| Online Meeting Analysis | Post-meeting behavioral breakdown of a recorded meeting. |
| Sharing Mechanism | Share meeting analysis with stakeholders via link or invite. |
| Live Feed | Signal stream across all deals and interactions. |

### In Progress

| Page | Notes |
|---|---|
| Contacts | Contact management across relationships. |
| HubSpot Integration | Bidirectional sync — user defines direction at connection time. |

### Needs Redesign (live but old visual style)

| Page | Notes |
|---|---|
| Performance Q | Analytics: Upper-Hand Ratio, talk-time, sentiment patterns, meeting frequency. |
| Team Q | Team-level view of the same metrics as Performance Q. |
| Settings | Account and admin settings. |

### Concepts Only (not shipped)

| Page | Notes |
|---|---|
| Dashboard Concept | Conversational AI assistant as primary interface. Not yet built. |
| Settings — Design Proposal | New settings design exploration. Not yet built. |

---

## Features

### My Relationships — The Home Base
First page after login. Table of all tracked accounts:
- Columns: Account, Last Event, Relationship Age, Events, Employees, Market Category,
  Deal Stage, Est. Deal Size
- Color-coded deal stage indicators
- Accounts created manually today; HubSpot sync coming

**Critical UX problem:** Empty state shows table headers and two CTAs ("Create Account" |
"Connect CRM — Coming Soon"). No example, no demo, no preview. CRM sync not yet live.
Users are asked to do work before they see anything. This is the biggest activation failure
in the product. (See: Key UX Problems below.)

---

### Relationship Overview — The Deal Deep Dive
Detail page for a single account. Three tabs:
- **Notes** — strategy, context, reminders
- **Events** — chronological list of all touchpoints (emails, meetings)
- **Members** — participants from both sides, with ability to track engagement per person

Left panel always visible: company logo, both sides' participants, deal stage, estimated
deal size, relationship age, company details (HQ, employees, revenue, funding, socials).

---

### Timeline + Relationship Overview — The Signal Layer
The most distinctive screen in the product. Combines a visual relationship timeline with
AI-generated narrative analysis.

**Top: Relationship Timeline**
- Horizontal timeline of all events, color-coded by side (user company / prospect / unassigned)
- Filters: Participants, Engagement Type, Period
- **Lenses:** Basic | Momentum | Gravity | Points of Interest
  Each lens reframes the same data to surface different patterns

**Middle: Selected Participants**
- Per-person engagement: email ratio, meeting ratio, first/last activity, location, LinkedIn
- **AI narrative per participant** — a paragraph explaining that person's role, behavior
  pattern, and what their engagement signals. Example: "Lisa is the CEO and consistently
  steps in for high-impact discussions. Her involvement signals moments of executive
  prioritization."

**Bottom: Relationship Overview**
- **Executive Pulse** — one-sentence deal status (STALLED / AT RISK / OPPORTUNITY)
- **Negotiation Narrative** — full AI paragraph on what's happening in the deal based on
  signals, behavioral patterns, and activity changes

---

### Online Meeting Analysis — Post-Meeting Behavioral Breakdown
Post-meeting analysis of a specific recorded meeting. Dark-themed, immersive.
**Not real-time.** Analysis delivered after the meeting (a few minutes to process).

What it analyzes:
- Turn dynamics — who spoke, interrupted, yielded, and when
- Vocal patterns — stress, speech rate, intonation
- Participant engagement — who was active vs. passive
- Sentiment shifts — where tone changed and what triggered it
- Authority dynamics — how perceived power shifted through the conversation

---

### Email Analysis — Q for Email
Lives as a Chrome extension inside Gmail and Outlook.

**Inline Analysis (received emails)**
Analysis panel alongside incoming emails, scoring:
- Authority / Upper Hand — who has the power position
- Sentiment — tone and intent signals
- Next Move — suggested response direction

**Send Analysis (outgoing drafts)**
Before sending, simulate how the draft will land:
- Scores on authority, competence, empathy, clarity
- Flags tone issues before they reach the prospect

**Authority Zone**
Visual gauge tracking perceived authority across all emails in a relationship over time.
Shows drift — whether the user is trending too aggressive or too submissive.

**Long Thread Feature**
Analysis of extended email threads — surfaces patterns and shifts across many exchanges.

---

### Temper — Prospect Personality Intelligence
LinkedIn-based behavioral analysis. Run before a meeting. Surfaces:
- Decision-making speed (fast vs. deliberate)
- Risk tolerance (conservative vs. bold)
- Interaction style (direct vs. diplomatic)

Lives as a Chrome extension on LinkedIn profiles. Design file: MilkyWay, Jan 2024.

---

### Sharing Mechanism — Stakeholder Communication
Share meeting analysis with people outside the product:
- **Invite by email** — send analysis to colleagues or stakeholders
- **Share link** — generate a shareable link
- **Preview** — see exactly what recipients will see before sharing
- **Manage Sharings** — view all active shares with activity log
- **Received view** — what it looks like to receive a shared analysis

---

### Live Feed — Signal Stream
Real-time feed of signals across all tracked relationships and interactions. Shows what's
moving — email signals, meeting signals, behavioral shifts — across the whole pipeline in
chronological order. Notification preferences allow filtering.

---

### Performance Q *(needs redesign)*
Analytics dashboard:
- Upper-Hand Ratio
- Talk-time distribution
- Meeting frequency and duration
- Sentiment patterns
- Response time analysis
- Authority dynamics over time

Currently live but in old visual style. Some charts are in "Exploration" state (new
in-design concepts, not yet shipped).

---

### Dashboard Concept *(concept only — not shipped)*
Conversational AI assistant as the primary interface. Key elements:
- Daily pipeline snapshot with delta indicators
- Natural language deal updates: risk flags, opportunities, upcoming meeting briefs
- Quick action chips: "Prep for 3PM call with Monte", "Write a follow-up for Spellar"
- Chat input for open questions
- Right sidebar: **AI Learning Score** — "3,400 emails and 18 meetings analyzed"

**Strongest element: AI Learning Score.** Directly addresses the "show me it works"
objection by showing the product getting smarter, and motivating users to connect more data.

---

## Extensions

| Extension | Status | Platform | Notes |
|---|---|---|---|
| Temper | Live | LinkedIn | Pre-meeting personality analysis |
| Q for Email (old) | Live | Gmail | Functional but visually outdated. Redesign designed. |
| Q for Email (new design) | Designed, not built | Gmail | More polished. Dark mode NOT planned. |
| Outlook Extension | Live | Outlook | Dark theme, mirrors Gmail features. HubSpot section included. |
| HubSpot Integration | In progress | HubSpot | Full intelligence layer inside HubSpot. |
| Signals | Live (old style) | All surfaces | Design system / component library for signals — not a screen file. |

### HubSpot Integration (detail)
Not just a data sync — a full intelligence layer inside HubSpot:
- Connection flow (from the Substrata side)
- Intelligent Analysis Page (embedded in a HubSpot deal record)
- Company Page (relationship intelligence on a HubSpot company record)
- All Companies view (signal overview across the full HubSpot pipeline)
- Email configuration (email analysis within HubSpot)
- Bidirectional sync — user defines direction at connection time

---

## Navigation

**Platform navigation:** Dark sidebar with icon-based navigation and expandable dropdown system.

The sidebar uses icon + label navigation for main sections. Dropdowns expand from the sidebar
to show sub-sections within each main area. The same sidebar structure applies consistently
across all platform pages.

**Extension navigation:** Chrome extension menus shown in context across Browser, Gmail
(Q for Email), LinkedIn (Temper), and HubSpot surfaces. Each surface has its own adapted
navigation pattern for the extension context.

---

## Onboarding & Acquisition Funnel

```
Website → Sign In → *Example → Additional → Platform Wizard
→ Analysis Examples → Upgrade Promotion → Pricing Page
→ Payment Flow → Success
```

### Stage Breakdown

**Website** — Marketing site. Entry point, drives to sign up.

**Sign In** — Email/password or OAuth.

***Example** *(critical)* — Immediately after sign in, before any setup. Users are shown
an example of what the product looks like with real data. Designed to answer the "show
me it works" objection. **Currently not reflected in the product UI — the empty state
does not deliver on this stage.**

**Additional** — Additional onboarding info collected (role, company size, use case,
tool connections).

**Platform Wizard** — Step-by-step guide to the platform. Walks through core features.
Has SSU flow, Quick Guide, Welcome popup, and Mobile view variants in the design file.

**Analysis Examples** — Shows example analyses (meeting analysis, email signals, relationship
overview) before users have their own data.

**Upgrade Promotion** — Freemium → paid conversion moment. Shown after users have
experienced enough value.

**Pricing Page** — Professional ($50/seat/month) or Edge (custom).

**Payment Flow → Success** — Payment capture and confirmation.

### Product Tours (in-product, post-signup)
Organized in 4 parts:

| Part | Focus |
|---|---|
| Part 1 | Intro — what Substrata is and how it works |
| Part 2 | Thread Analysis — how to read email signals |
| Part 3 | Simulation & Feedback — how to use draft simulation |
| Part 4 | What's next — next steps and features to explore |

---

## Design System

### Typography
**Font:** Poppins (single typeface across the product)

| Style | Size / Line Height |
|---|---|
| Display Large | 72 / 104 |
| Display Medium | 64 / 96 |
| Display Small | 32 / 48 |
| Headline Large | 48 / 72 |
| Headline Medium | 40 / 60 |
| Headline Small | 32 / 48 |
| Body and label sizes | Smaller scale below headlines |

### Color Palette
Primary: **Yellow**
Secondary: **Orange**
Additional: Purple, Blue, Green, Red, Pink

Full token set includes:
- Grey / Neutral scale
- Semantic colors (background, surface, inverse, outline, lite, overlay)
- All colors available in both normal and inverse variants

### Spacing
Token-based spacing scale: `[Spacing]-1` through `[Spacing]-16`

### Corner Radius
Token-based radius scale: `[Corner-Radius]-1` through `[Corner-Radius]-6`
Range: 0px through 999px (pill)

### Logotype
- Icon: `//` mark, 32px
- Logo: Substrata wordmark, 32px
- Both available in normal and inverse versions

### Design Library Structure
Figma foundations covered: Palette, Typography, Visual Identity, Icons, Grid & Spacings,
Elevation, Motion. Components: Buttons, Fields, Tabs (and more to be mapped).

---

## Key UX Problems

### 1. Empty State — My Relationships *(highest priority)*
First screen after login. Shows table headers + "Create Account" CTA + disabled "Connect
CRM — Coming Soon." No preview, no demo, no sample data.

**Why this is the biggest problem:**
- Primary objection is "show me it works" — this screen asks them to do work first
- CRM sync isn't live, so only manual creation is available
- Empty headers make the state feel broken, not just new
- The `*Example` funnel stage was designed to solve exactly this — but the UI doesn't
  deliver on it

**What it needs:** A demo/sample relationship to explore, or a guided creation flow that
shows analysis appearing in real time as they set up their first account.

### 2. Mobile Experience
A modal blocks the interface on mobile with a "best experienced on desktop" message.

The most common mobile use case — checking a deal brief before walking into a meeting — is
exactly when users need Substrata most. This experience doesn't serve that moment.

### 3. Funnel/Product Misalignment
The funnel design includes a `*Example` stage specifically to show a demo before setup.
The current My Relationships empty state doesn't deliver on this. The funnel thinking and
the current implementation are misaligned.

---

## Competitive Positioning

| Capability | Gong | Chorus | Salesken | Clari Copilot | Substrata |
|---|---|---|---|---|---|
| Call recording & transcription | ✓ | ✓ | ✓ | ✓ | ✓ |
| Keyword & topic tracking | ✓ | ✓ | ✓ | ✓ | — |
| Power dynamics analysis | — | — | — | — | ✓ |
| Email behavioral analysis | — | — | — | — | ✓ |
| Prospect personality profiling | — | — | — | — | ✓ |
| Authority Zone tracking | — | — | — | — | ✓ |
| Real-time coaching | — | — | ✓ | ✓ | — |
| CRM integration | ✓ | ✓ | ✓ | ✓ | HubSpot |

**Core differentiation:** Competitors answer "what was said?" — Substrata answers
"what was really happening?" The only tool that analyzes behavioral and psychological
signals, not just content.

---

## Pricing

| Plan | Price | Seats |
|---|---|---|
| Professional | $50/seat/month | Up to 5 seats |
| Edge | Custom | Medium-large teams |

---

## Claimed Performance Metrics (self-reported, from homepage)

| Metric | Improvement |
|---|---|
| Win rate | +70.9% |
| Goal attainment | 8.32x |
| Sales cycle length | −29.7% |
| Demo bookings | 4.41x |

These are powerful claims. They belong in onboarding and empty states — not just on the
marketing site — to address the "show me it works" objection before users have their own data.

---

*Sources: Figma design files (Platform, Extensions folder, Funnels, Design Library),
substrata.me, help.substrata.me, user research (users.md), competitive research (competitors.md)*
