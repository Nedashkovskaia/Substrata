# Modal

**Figma:** https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2739-10130
**Status:** Complete

---

## Structure

```
Modal
├── Header — title + close button (X)
├── [Slot] Content — swappable content area (see below)
└── Footer — Cancel + Apply buttons (real Button instances)
```

Width: 460px. Height adapts to the content in the slot.

---

## Content Slot

The `[Slot] Content` area is **optional**. Two modes:

| Mode | When to use |
|---|---|
| **Predefined variant** | Pick a content type from the `modal-content-predefined` set — structured, consistent layout |
| **Slot ON (free)** | Designer turns on the Slot toggle to build a custom content layout freely |

The slot pattern gives flexibility without breaking the modal shell structure.

---

## Predefined Content Variants

| Variant | Size | Contents |
|---|---|---|
| Alert | 460×176 | Icon + title + body text (centered) |
| Form | 460×200 | 2× real Fields components (text-field, M) |
| Upload — Empty | 460×275 | Dashed drop zone + Browse button (Outlined, S) |
| Upload — Preview | 460×325 | Image preview + slider track |
| List | 460×260 | 4 rows — user-avatar (36px, Icon) + name + dividers |
| Action List | 460×224 | 4 rows — user-avatar + name + action text |

All predefined variants use real design system component instances (Button, Fields, user-avatar).

---

## Design System Components Used

- **Button** (set `129:543`) — Cancel (Outlined S) and Apply (Filled S) in footer; Browse (Outlined S) in Upload
- **Fields** (set `185:1389`) — Text Field, default state, M size in Form variant
- **User Avatar** (set `1394:1699`) — 36px, Icon type in List and Action List variants

---

## Usage Notes

- Modal always has a close (X) button in the header — never omit it
- Footer always has Cancel + Apply — use the Outlined/Filled pairing
- Use predefined content variants wherever possible for consistency
- Only use free slot for genuinely unique one-off content layouts
- Do not use modals for navigation — modals are for focused tasks or confirmations
- Overlay background: `Elevation/3 — Modal` shadow
