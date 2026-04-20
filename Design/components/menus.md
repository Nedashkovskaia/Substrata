# Menus

**Figma:** https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2080-4143
**Status:** Complete

---

## Platform — Sidebar Navigation

Dark sidebar with icon-based navigation. Expandable dropdown system.

**Structure:**
- Icons only — labels appear on hover, not permanently visible
- Sidebar does not expand — it stays collapsed at all times
- Consistent across all platform pages

---

## Context Menus

Right-click / overflow menus for in-page actions. Used in tables, cards, and list items.

---

## Extension Navigation

Master menus shown in context across all extension surfaces:

| Surface | Context |
|---|---|
| Browser | Main extension popup — sign in, dashboard, settings |
| Gmail | Q for Email panel — inline with email thread |
| LinkedIn | Temper panel — overlaid on LinkedIn profile |
| HubSpot | Intelligence layer — embedded in deal/company record |

Each surface has its own adapted navigation pattern for the extension context. The sidebar nav does not appear in extensions — each extension has its own compact navigation.

---

## Usage Notes

- Sidebar uses `Inverse/InverseSurface` (Neutral-80 `#18222f`) background
- Context menus use `Elevation/2 — Overlay` shadow
- Extension menus are compact — designed for limited chrome extension width
- Dropdown items use consistent list item pattern with hover state
