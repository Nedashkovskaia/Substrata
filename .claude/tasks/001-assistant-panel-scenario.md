# Task 001: Assistant Panel — Scenario & Interactivity Upgrade

**Created:** 2026-04-11 17:00
**Status:** Planning
**Task file:** .claude/tasks/001-assistant-panel-scenario.md

---

## Brief

The current AssistantPanel is static — hardcoded strings, no real data model, no interactivity beyond thumbs and quick actions. The goal is to:

1. Build a realistic background data layer (scenario.js) that drives all panel content
2. Refactor AssistantPanel to render message blocks from that data, not hardcoded JSX
3. Simulate a multi-turn conversation so the input area actually works
4. Make the whole thing feel like a real AI sales assistant — proactive daily brief, deal context, signals, and responsive chat

---

## Current State Audit

### What exists
- Static greeting + date
- Hardcoded stats row (four values hard-coded inline)
- 4 bullet lines of text, hardcoded
- SpellarCard and MonteCard hardcoded components
- 1 pipeline sentence, hardcoded
- Thumbs feedback (stateful but disconnected)
- 4 quick-action chip buttons (static labels, no action)
- Chat input (captures text, does nothing)

### Problems
- Nothing is data-driven — adding a new insight means editing JSX
- No conversation model — input has nowhere to go
- No message history — can't show back-and-forth with the AI
- Content types are mixed together with no clear schema
- The quick actions don't reflect actual conversation state
- No visual differentiation between proactive brief vs. user vs. AI messages

---

## Background Scenario Data

This is the fictional but realistic universe Rachel lives in. Everything in the assistant should reference this data.

### The User
```
Name: Rachel Perk
Role: Head of Sales
Company: Substrata
Date: Monday, September 12, 2025
```

### Pipeline Summary
```
Stage            Count    Value       WoW Change
Discovery          132    $2.1M          +22
Negotiations        51    $1.4M           +8
Closed Won          32    $890K           +4
Closed Lost          4     $95K           +1 (bad)

Pipeline total: $3.5M | +12% vs last week
Win rate (30d): 38.5% | +2.1pp
Avg deal cycle: 34 days | -3 days (improving)
```

### Key Deals
```
ID  Name              Stage          Value    Owner        Status      Days since contact
D1  Spellar           Negotiations   $48,000  Martin G.    AT RISK     9 days no contact
D2  Navi x Monte      Discovery      $65,000  Rachel       OPPORTUNITY meeting today 3PM
D3  Globex Ltd.       Negotiations   $120,000 Rachel       ACTIVE      contacted 2 days ago
D4  Acme Corp         Closed Won     $85,000  Harry K.     WON         closed Sep 10
D5  Initech           Discovery      $34,000  Laura P.     WARM        replied yesterday
D6  Umbrella Corp     Discovery      $29,000  Rachel       COLD        no reply 14 days
```

### Key Contacts
```
Harry K.  — AE, closed Acme Corp. High performer this week.
Laura P.  — AE, working Initech. Got a reply yesterday after 5-day silence.
Martin G. — AE, owns Spellar. Hasn't followed up in 9 days. Needs a nudge.
Monte     — Prospect at Navi. Meeting at 3PM today. Decision maker. 2 previous calls.
```

### Signals (last 24h)
```
S1  Harry K. email to Acme Corp replied positively → deal moved to Closed Won
S2  Laura P. message to Initech received warm reply → sentiment improved
S3  Globex thread — 3 new emails, tone shifted positive (was neutral last week)
S4  Spellar — last outreach Sep 3. No response. Decision maker changed job title on LinkedIn.
S5  Umbrella Corp — no activity 14 days, risk of going cold
```

### Today's Meetings
```
09:00 AM  Pipeline Review — Sales Team (Google Meet)
11:35 AM  Martin G. and Substrata (Zoom)
11:35 AM  Substrata Product | Recurring Session (Google Meet)
11:55 AM  Martin G. and Rachel (Google Meet)
03:00 PM  Navi x Monte — prepared brief available (Google Meet) ← key one
```

### Meeting Brief: Navi x Monte (3PM)
```
Context: 2 previous calls. Monte expressed interest in the reporting module.
Last call: Aug 28 — he asked about API integrations and pricing tiers.
Recommended talking points:
  1. Lead with the new API connector they asked about (now live)
  2. Address pricing — propose the mid-tier plan ($65K/yr)
  3. Ask for a timeline commitment — he mentioned "Q4 budget"
Tone signal: Positive. Monte has opened every email within 2 hours.
Risk: Competitor Veriflow was mentioned in call 1. Hasn't come up since.
```

---

## Planned Content Architecture

### Message Types (schema)

Each message in the conversation history has this shape:

```js
{
  id: string,
  role: 'assistant' | 'user',
  type: 'summary' | 'insight' | 'deal-card' | 'text' | 'brief' | 'action-list',
  timestamp: string,   // "09:01 AM"
  content: { ... }    // type-specific payload
}
```

### Message Block Renderers

| type         | Visual treatment                                           |
|--------------|------------------------------------------------------------|
| `summary`    | Today's greeting + stats row — always first in session     |
| `insight`    | Bullet-style paragraph, may contain inline deal card       |
| `deal-card`  | SpellarCard / MonteCard style embedded card                |
| `brief`      | Structured brief block with bullet talking points          |
| `text`       | Plain assistant or user message bubble                     |
| `action-list`| Numbered recommended actions with CTA buttons              |

### Conversation Flow to Simulate

**Turn 0 — Assistant (proactive, on load)**
Daily summary: greeting, stats, 5 insight bullets with embedded cards, pipeline trend, feedback widget.

**Turn 1 — User (pre-seeded, clickable)**
Quick action: "What should I prioritize today?"

**Turn 2 — Assistant**
Ranked priority list:
1. Follow up on Spellar (Martin G. — 9 days silent, decision maker may have moved)
2. Prep for 3PM Monte call (brief ready)
3. Nudge Umbrella Corp (14 days cold, at risk of dying)
4. Celebrate Acme Corp win with Harry — use as team morale signal

**Turn 3 — User (pre-seeded)**
"Tell me more about Spellar"

**Turn 4 — Assistant**
Spellar deep-dive: deal history, risk factors, recommended action (email draft suggestion), urgency score.

**Turn 5 — live input**
Rachel types something → simulated AI response after 1.2s delay with typing indicator.

---

## Implementation Plan

### Step 1 — Data layer
Create `src/data/scenario.js`:
- Export `pipeline`, `deals`, `contacts`, `signals`, `meetings`, `meetingBriefs`
- Export `initialMessages` — the pre-seeded conversation history (Turns 0–4 above)
- Export `quickActions` as context-aware objects (label + resulting user message)

### Step 2 — Message rendering
Refactor AssistantPanel:
- Replace hardcoded JSX blocks with `messages.map(msg => <MessageBlock key={msg.id} msg={msg} />)`
- `MessageBlock` switches on `msg.role` and `msg.type`
- User messages: right-aligned bubble, dark bg, white text
- Assistant messages: left-aligned, full-width text blocks
- Keep SpellarCard/MonteCard as sub-renderers for `deal-card` type

### Step 3 — Chat interactivity
- Input submit (Enter or button): appends user message, shows typing indicator for 1.2s, then appends AI response
- AI response for unknown inputs: generic "I'm analyzing that..." + one relevant insight from the data
- Quick action chips: clicking one appends that message directly and triggers the mapped assistant response

### Step 4 — Typing indicator
Small animated component: three dots pulsing, shown as a message bubble while AI "thinks"

### Step 5 — Auto-scroll
After each new message, scroll the content area to bottom

---

## Files to Create / Modify

| File | Action |
|---|---|
| `src/data/scenario.js` | CREATE — all background data + initial message history |
| `src/components/AssistantPanel.jsx` | MODIFY — data-driven rendering, conversation state, input handling |
| `src/components/assistant/MessageBlock.jsx` | CREATE — renders one message by type |
| `src/components/assistant/TypingIndicator.jsx` | CREATE — animated 3-dot indicator |

---

## Design Notes

- User bubble: `inverseSurface` bg, `onInverseSurface` text, `radius.md`, right-aligned, max-width 80%
- Assistant blocks: no bubble — full width text like current style
- Typing indicator: 3 dots, `onSurfaceDisabled` color, `successContainer`-ish animation
- Timestamps: `10px`, `onSurfaceVariant`, shown on hover or below each turn group
- Quick actions after Turn 0 only show context-relevant chips based on last assistant message
- Auto-scroll should be smooth, not instant

---

## What NOT to build (scope guardrails)

- No real API calls — all responses are looked up from a static response map
- No streaming — the 1.2s delay + reveal is enough to feel real
- No markdown parsing in messages — rich content uses typed blocks, not raw markdown
- No auth, no persistence — session resets on refresh (this is a prototype)
