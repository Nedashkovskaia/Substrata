# Extensions Research

Substrata's surface area goes beyond the web platform. Five browser extensions
deliver intelligence directly inside the tools users already work in.

---

## 1. Temper for LinkedIn
**Status:** Live
**File:** Temper (JKm833uZsPJf5Ec7Rz4c9G)
**Version:** MilkyWay | Jan 2024

A Chrome extension that runs on LinkedIn profiles. Before a meeting, users
visit a prospect's LinkedIn page and Temper surfaces a behavioral analysis:
- Decision-making speed (fast vs. deliberate)
- Risk tolerance (conservative vs. bold)
- Interaction style (direct vs. diplomatic)

**Purpose:** Walk into every meeting knowing how the other person thinks —
before a single word is exchanged. Pre-meeting preparation, not post-meeting
analysis.

---

## 2. Q for Email — Gmail (Live Version)
**Status:** Live
**File:** Q for Email (9RrAV7Yze2Nieu4mAn3EIr)
**Design quality:** Old visual style ("horrible version" per team)

The currently shipped Gmail extension. Older light-themed design. Complex
branching flow with many states. Covers:
- Email analysis on received messages
- Draft simulation before sending
- Authority Zone tracking
- Wizard / onboarding flow for first use

Functionally complete but visually outdated. Redesign designed but not
yet developed.

---

## 3. Q for Email — Gmail (New Design)
**Status:** Designed, not yet developed
**File:** Gmail Extension — New Design Version (jOQWoeyGBJscwdR7qCQBBp)

A complete visual redesign of the Gmail extension. Not yet built.
Sections in the design file:
- Example states
- Inactivity handling
- Permalink views
- Signals display
- System communication

Significantly more polished than the live version. When developed, this
will replace the old version.

**Note:** Dark mode shown in this file is not planned for implementation.

---

## 4. Q for Email — Outlook Extension
**Status:** Live
**File:** Outlook Extension (sXN15NFZ0ZOLLP6RhadMBO)

Mirrors the Gmail extension functionality inside Microsoft Outlook.
Dark-themed UI. Multiple states and analysis views.

Notable: Contains a "Grid analysis can be enabled (New feature)" banner —
a feature available but not yet turned on by default.

Also includes a HubSpot section — showing the integration surface
within the Outlook context.

---

## 5. HubSpot Integration
**Status:** In progress
**File:** HubSpot Integration (1K0wUFbdaJi0Sqa8zZzFjt)

Not just a data sync — a full intelligence layer inside HubSpot. Sections:
- **Connection flow:** How users connect Substrata to HubSpot from
  the Substrata side
- **Intelligent Analysis Page:** Analysis view embedded inside a HubSpot
  deal record
- **Company Page:** Relationship intelligence on a HubSpot company record
- **All Companies view:** Signal overview across the full HubSpot pipeline
- **Email configuration:** Setting up email analysis within HubSpot

This is a significant surface area. When complete, users who live in HubSpot
won't need to leave to access Substrata's intelligence layer.

**Bidirectional sync:** User defines data flow direction at connection time
(Substrata → HubSpot, HubSpot → Substrata, or both).

---

## 6. Signals — Design System
**Status:** Live (old version)
**File:** Signals (KM3ogSxUVw8uCF9LGXLufI)

This file is primarily a **design system / component library** for how
signals are displayed across the product — not a product screen file.
Contains:
- Score label components
- Signal indicator visuals
- Tooltip designs
- Data visualization building blocks

The visual language for signals (how scores, authority levels, sentiment
shifts are rendered) lives here. Used across both the platform and extensions.

---

## Summary

| Extension | Status | Platform | Notes |
|---|---|---|---|
| Temper | Live | LinkedIn | Pre-meeting personality analysis |
| Q for Email (old) | Live | Gmail | Functional but needs redesign |
| Q for Email (new) | Designed only | Gmail | Not yet developed |
| Outlook Extension | Live | Outlook | Dark theme, mirrors Gmail features |
| HubSpot Integration | In progress | HubSpot | Full intelligence layer in HubSpot |
| Signals components | Live (old style) | All surfaces | Design system for signal visuals |
