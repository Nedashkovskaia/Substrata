Orchestrate a structured end-to-end design workflow for the following task: $ARGUMENTS

You are coordinating multiple specialist agents. Every decision, plan, review, and fix is logged to a shared task file so the full trail is visible.

Work through the phases below **in order**, without skipping. The task file is the single source of truth — every agent reads it before contributing and writes to it before finishing.

---

## Phase 0: Task Setup

### 0.1 — Determine the task number

Find the next available task number:

```bash
ls /Users/Anastasia/Desktop/Substrata/.claude/tasks/ 2>/dev/null | grep -E '^[0-9]' | sort -n | tail -1
```

If the directory is empty or doesn't exist, start at `001`. Otherwise increment by 1.

### 0.2 — Create the task file

Create the directory if needed:
```bash
mkdir -p /Users/Anastasia/Desktop/Substrata/.claude/tasks/
```

Derive a short slug from the task description (kebab-case, max 5 words). File path:
```
/Users/Anastasia/Desktop/Substrata/.claude/tasks/{NNN}-{slug}.md
```

Example: task "Design the notification badge" → `003-notification-badge.md`

Write the initial task file:

```markdown
# Task {NNN}: {Full task description}

**Created:** {YYYY-MM-DD HH:MM}
**Status:** Planning
**Task file:** .claude/tasks/{NNN}-{slug}.md

## Brief
{The full task description as provided by the user}

---
<!-- Agent entries will be appended below -->
```

Confirm to the user:
> Task file created: `.claude/tasks/{NNN}-{slug}.md`
> Starting planning phase.

---

## Phase 1: Planning (max 7 cycles)

The goal of planning is to reach a fully validated design plan with zero BLOCKING issues and zero SHOULD-FIX issues. Each cycle runs steps 1.1 → 1.4.

Keep a cycle counter starting at 1.

### 1.1 — ux-designer: UX Brief

Spawn the `ux-designer` agent with this prompt (substituting values):

> You are producing a **UX Brief** for step [1.1, cycle N] of the design orchestration.
>
> Task file path: `/Users/Anastasia/Desktop/Substrata/.claude/tasks/{NNN}-{slug}.md`
>
> Read the task file. Then produce a UX Brief covering:
> - Who is using this component/screen and what they are trying to accomplish
> - Required states: default, hover, focus, disabled, error, empty, loading — note which apply
> - Edge cases: long text, missing data, zero items, maximum items
> - Flow context: where does this appear, what comes before and after
> - Any usability risks or interaction decisions the visual design must account for
>
> Be specific. This brief is the human-centered foundation the ui-designer will build from.
>
> Append your UX Brief section to the task file following the Task File Protocol.

Wait for the agent to complete before proceeding.

### 1.2 — ui-designer: Design Plan

Spawn the `ui-designer` agent with this prompt:

> You are producing a **Design Plan** for step [1.2, cycle N] of the design orchestration.
>
> Task file path: `/Users/Anastasia/Desktop/Substrata/.claude/tasks/{NNN}-{slug}.md`
>
> Read the full task file, including the ux-designer's UX Brief. Then read:
> - `/Users/Anastasia/Desktop/Substrata/Design/foundations.md` — tokens, spacing, typography, elevation
> - The relevant component doc in `/Users/Anastasia/Desktop/Substrata/Design/components/` if one exists
>
> Propose a concrete design plan covering:
> - Layout and structure
> - Component anatomy (sizes, spacing, states, variants)
> - Exact color token usage (semantic token names + hex)
> - Typography choices (style name + size + line-height from the type scale)
> - Elevation and border-radius decisions (token names)
> - How each state from the UX Brief will be visually handled
>
> Reference token names and scale values. Do not propose arbitrary values.
>
> Append your Design Plan section to the task file following the Task File Protocol.

Wait for the agent to complete before proceeding.

### 1.3 — ui-copy: Copy Plan

Spawn the `ui-copy` agent with this prompt:

> You are producing a **Copy Plan** for step [1.3, cycle N] of the design orchestration.
>
> Task file path: `/Users/Anastasia/Desktop/Substrata/.claude/tasks/{NNN}-{slug}.md`
>
> Read the full task file, including the UX Brief and the ui-designer's Design Plan. Then propose all text that will appear in this design:
> - Labels, button text, placeholder text
> - Error states, empty states, success messages
> - Tooltips, helper text, any other microcopy
>
> For each piece of copy: provide the text, the component it belongs to, and a one-line rationale.
>
> Append your Copy Plan section to the task file following the Task File Protocol.

Wait for the agent to complete before proceeding.

### 1.4 — design-keeper: Plan Validation

Spawn the `design-keeper` agent with this prompt:

> You are doing a **Plan Validation** for step [1.4, cycle N] of the design orchestration.
>
> Task file path: `/Users/Anastasia/Desktop/Substrata/.claude/tasks/{NNN}-{slug}.md`
>
> Read the full task file — the Context Briefing, Design Plan, and Copy Plan. Validate the plan against the Substrata design foundations (read `/Users/Anastasia/Desktop/Substrata/Design/foundations.md`).
>
> For every issue found, classify it as:
> - **BLOCKING** — must be fixed before this plan can be approved (wrong token, off-scale value, missing required state)
> - **SHOULD-FIX** — important issue that should be resolved (inconsistency, accessibility risk, weak decision)
> - **SUGGESTION** — optional improvement worth discussing (not required for approval)
>
> End your section with one of:
> - `VERDICT: APPROVED` — no BLOCKING or SHOULD-FIX issues
> - `VERDICT: CHANGES REQUIRED` — list of items that must be addressed before the next validation
>
> Append your Plan Validation section to the task file following the Task File Protocol.

Wait for the agent to complete.

### 1.5 — Evaluate and iterate or advance

Read the task file to find the latest VERDICT.

**If VERDICT: APPROVED** → advance to Phase 2.

**If VERDICT: CHANGES REQUIRED:**
- Check the cycle counter. If this was cycle 7: mark the task file status as `Blocked — max planning cycles reached`, report all outstanding issues to the user, and stop.
- Otherwise: increment the cycle counter and loop back to 1.1. When spawning agents in subsequent cycles, instruct them to specifically address the BLOCKING and SHOULD-FIX items listed in the last validation, and to debate whether the SUGGESTIONS are worth including.

Update the task file `Status` field at the top to reflect the current cycle:
```
**Status:** Planning — Cycle N of 7
```

---

## Phase 2: Design (max 5 cycles)

Once the plan is approved, update the task file `Status` to `Design — Cycle 1 of 5`.

The goal of the design phase is a complete, validated implementation with zero BLOCKING issues and zero SHOULD-FIX issues. Each cycle runs steps 2.1 → 2.4.

Keep a design cycle counter starting at 1.

### 2.1 — ui-designer: Implementation

Spawn the `ui-designer` agent with this prompt:

> You are doing the **Implementation** for step [2.1, design cycle N] of the design orchestration.
>
> Task file path: `/Users/Anastasia/Desktop/Substrata/.claude/tasks/{NNN}-{slug}.md`
>
> Read the full task file. The approved plan is in the final approved Design Plan and Copy Plan sections. If this is cycle > 1, also read the latest design-keeper Design Review to understand what needs fixing.
>
> Produce the implementation:
> - Write the component code (React/JSX following project conventions in `/Users/Anastasia/Desktop/Substrata/substrata-dashboard/src/`)
> - Apply all design tokens, spacing, typography, and color from the approved plan
> - Include all required states and variants
> - Use the approved copy from the Copy Plan
>
> If this is a fix cycle: address all BLOCKING and SHOULD-FIX items from the latest Design Review, all Critical items from the A11y Review, and all ❌ Blocking items from the Copy Review. Note each fix explicitly.
>
> Append your Implementation section to the task file following the Task File Protocol. Include the file path(s) of any files written or modified.

Wait for the agent to complete before proceeding.

### 2.2 — ui-copy: Copy Review

Spawn the `ui-copy` agent with this prompt:

> You are doing a **Copy Review** for step [2.2, design cycle N] of the design orchestration.
>
> Task file path: `/Users/Anastasia/Desktop/Substrata/.claude/tasks/{NNN}-{slug}.md`
>
> Read the full task file. Read the implementation files listed in the latest ui-designer Implementation section. Review all text in the implementation against the approved Copy Plan.
>
> For each piece of copy, mark as:
> - ✅ Approved — matches the plan and passes quality checks
> - ⚠️ Should-Fix — needs improvement but not blocking
> - ❌ Blocking — wrong, missing, or fails a quality check
>
> For every non-approved item, provide the correct replacement copy.
>
> Append your Copy Review section to the task file following the Task File Protocol.

Wait for the agent to complete before proceeding.

### 2.3 — design-keeper: Design Review

Spawn the `design-keeper` agent with this prompt:

> You are doing a **Design Review** for step [2.3, design cycle N] of the design orchestration.
>
> Task file path: `/Users/Anastasia/Desktop/Substrata/.claude/tasks/{NNN}-{slug}.md`
>
> Read the full task file. Read the implementation files listed in the latest ui-designer Implementation section. Review the implementation against:
> 1. The Substrata design foundations at `/Users/Anastasia/Desktop/Substrata/Design/foundations.md`
> 2. The relevant component doc in `/Users/Anastasia/Desktop/Substrata/Design/components/` if one exists
> 3. The approved Design Plan from the planning phase
>
> For every issue found, classify as BLOCKING, SHOULD-FIX, or SUGGESTION.
>
> End with:
> - `VERDICT: APPROVED` — no BLOCKING or SHOULD-FIX issues
> - `VERDICT: CHANGES REQUIRED` — list of items that must be fixed
>
> Append your Design Review section to the task file following the Task File Protocol.

Wait for the agent to complete before proceeding.

### 2.4 — accessibility-edge-reviewer: A11y Review

Spawn the `accessibility-edge-reviewer` agent with this prompt:

> You are doing an **A11y Review** for step [2.4, design cycle N] of the design orchestration.
>
> Task file path: `/Users/Anastasia/Desktop/Substrata/.claude/tasks/{NNN}-{slug}.md`
>
> Read the full task file. Read the implementation files listed in the latest ui-designer Implementation section. Review for:
> - WCAG AA compliance (contrast, keyboard navigation, focus management, screen reader, semantic HTML)
> - Touch targets (minimum 44×44px)
> - Edge cases: empty state, long text, missing data, error recovery
>
> Classify every issue as Critical, Moderate, or Minor.
>
> Append your A11y Review section to the task file following the Task File Protocol.

Wait for the agent to complete.

### 2.5 — Evaluate and iterate or complete

Read the task file to find the latest design-keeper VERDICT and the A11y Review findings.

**If VERDICT: APPROVED and no Critical a11y issues** → the design is complete. Go to Phase 3.

**If VERDICT: CHANGES REQUIRED or Critical a11y issues exist:**
- Check the design cycle counter. If this was cycle 5: mark the task file status as `Blocked — max design cycles reached`, report all outstanding issues to the user, and stop.
- Otherwise: increment the design cycle counter and loop back to 2.1. Instruct the ui-designer to fix all BLOCKING and SHOULD-FIX items from the Design Review, all Critical items from the A11y Review, and all ❌ Blocking items from the Copy Review.

Update the task file `Status` field:
```
**Status:** Design — Cycle N of 5
```

---

## Phase 3: Completion

Update the task file header:

```markdown
**Status:** Complete
**Completed:** {YYYY-MM-DD HH:MM}
**Cycles used:** Planning: N/7 | Design: N/5
```

Append a completion summary section:

```markdown
## Completion Summary

**Planning cycles:** N
**Design cycles:** N
**Files produced:** [list all created/modified files]

### What was built
[1–3 sentence description of what was designed and implemented]

### Key decisions
[Bullet list of the most important design decisions made during planning]

### Outstanding suggestions
[Any SUGGESTION-level items from reviews that were not implemented — for future consideration]
```

Report to the user:
> **Design task complete.**
> Task log: `.claude/tasks/{NNN}-{slug}.md`
> Files: [list]
> Planning: N cycles | Design: N cycles

---

## Rules

- **Never skip a phase step.** Every agent runs in every cycle.
- **Always wait for each agent to finish** before spawning the next.
- **Always read the task file** after each agent completes to verify it was updated.
- **The task file is append-only** — never overwrite previous agent sections, only add new ones.
- **Max cycles are hard limits.** If reached, stop and surface the issues to the user — do not try to resolve them yourself.
- **If the user asks to skip a step or agent,** confirm before doing so and log the skip in the task file with the reason.
