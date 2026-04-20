# Fields & Selectors

**Figma:** https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2582-14923
**Status:** Complete

---

## Types

### Text Field
Free-form text input. Has Title (label above) and placeholder text inside.

### Picklist (Dropdown/Select)
Selection input with chevron. Opens a dropdown list of options.

---

## Variants

Both types come in two visual variants:
- **Without border** — minimal, blends into surface
- **With border** — explicit outlined border, higher contrast

---

## States

| State | Description |
|---|---|
| Default | Label + placeholder, no interaction |
| Hover | Cursor over field — outline highlighted |
| Active | User has clicked into field and is typing |
| Input | Has typed value |
| Disabled | Grayed out, not interactive |
| Valid | Successful validation — green outline |
| Error | Validation failed — red outline + error message below |

Semantic color tokens and spacing tokens are applied throughout — border colors, text colors, fill, and padding all reference the design token library.

---

## Dropdown List
Standalone list component used when picklist is open.
- Default: 2 options visible (compact)
- Expanded: 5 options visible (standard)

---

## Usage Notes

- Always include a Title (label) — never a field without context
- Error messages sit below the field, in red, matching the Attention semantic color
- Valid state uses Success green outline
- Use Picklist for any predefined option set; Text Field for open input
