# Tooltips & Hints

**Figma:** https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2582-21826
**Status:** Complete

---

## Tooltip

Dark background (`Inverse/InverseSurface`), white text. Appears on hover.

**Structure:** Title (optional) + content text + Action link (optional)

**Directions:** 6 rows × 4 columns = 24 direction variants covering all positions:
top-left · top-center · top-right · bottom-left · bottom-center · bottom-right · left · right (+ variations)

**Usage:**
- Explain non-obvious UI elements on hover
- Keep content text short — 1–2 sentences max
- Action link for "Learn more" or contextual deep links
- Never use tooltips for critical information — it's hidden until hover

---

## Hint

Light background, smaller and more compact than tooltip. Appears inline or as a callout.

**Variants:**
- Basic hint: short label only
- Extended hint: with icon list (e.g. word count breakdown per participant)
- Comparison hint: shows two values side by side (e.g. My word count vs. Prospect's word count)

**Usage:**
- Inline contextual help — visible without hover
- Used in analysis views to explain scores and metrics
- Extended variant used in Email Analysis / Simulation results

---

## Usage Notes

- Tooltip: on-hover, transient, for UI clarification
- Hint: persistent, contextual, for data explanation
- Both use `Elevation/2 — Overlay` shadow
