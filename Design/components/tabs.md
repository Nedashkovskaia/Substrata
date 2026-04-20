# Tabs

**Figma:** https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2641-9805
**Status:** Basic — states exist, limited variants

---

## States

| State | Visual |
|---|---|
| Active | Dark filled pill — `Tertiary/Tertiary` background, white label |
| Default | No background, default text color |
| Disabled | Reduced opacity, not interactive |

---

## Structure

Tab bar is a horizontal group of tab items. Active tab is visually distinct with a filled dark pill. Tabs do not have an underline indicator — they use the filled pill pattern.

## Interaction

Tab switching always uses a **sliding animation** — the dark pill background slides from the previously active tab to the newly active tab. Never a hard cut or fade. This is a required behavior, not optional.

---

## Usage Notes

- Used in: Relationship Overview (Notes / Events / Members), Online Meeting Analysis sections
- Tab labels should be short — 1–2 words maximum
- Do not use tabs for navigation between pages — tabs are for in-page content switching
- Active pill uses `Tertiary/Tertiary` (Neutral-80 `#18222f`)
