---
name: Task 001 — Assistant Panel Scenario
description: Background data universe, conversation flow, and implementation plan for making the AssistantPanel data-driven and interactive
type: project
---

Task file: `.claude/tasks/001-assistant-panel-scenario.md`

The AssistantPanel upgrade is planned but NOT yet implemented.

**Why:** Current panel is fully hardcoded static JSX — no data model, no real input handling, no conversation history.

**Planned approach:**
- Create `src/data/scenario.js` with the full fictional sales universe (Rachel Perk, Head of Sales, 6 deals, contacts, signals, meetings)
- Introduce a `messages` array state with typed message objects (summary, insight, deal-card, brief, text, action-list)
- Pre-seed 4 conversation turns (0=daily brief, 1=user asks priority, 2=assistant ranks, 3=user asks Spellar, 4=assistant deep-dives)
- Live input triggers a 1.2s typing indicator then a static mapped response
- New files: `src/components/assistant/MessageBlock.jsx`, `TypingIndicator.jsx`

**How to apply:** When asked to implement the assistant, start from the task file. Don't invent new data — use the scenario defined there. Keep all AI responses static/mapped, no real API calls.
