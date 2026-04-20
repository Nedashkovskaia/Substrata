# Text Area

**Figma:** https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2727-974
**Status:** Complete

---

## Sizes

| Size | Width | Usage |
|---|---|---|
| M | 352px | Standard forms |
| S | 280px | Compact contexts |

Default height accommodates ~4 lines of text. Height grows with content.

---

## States

| State | Border | Description |
|---|---|---|
| Default | `Stroke/Default` | Empty, placeholder visible |
| Hover | `Information/Information` (blue) | Cursor over field — outline highlighted |
| Active | `Stroke/Default` | User is typing — text color switches to default |
| Valid | `Success/Success` (green) | Passes validation — green border + "Looks good!" helper |
| Error | `Attention/Attention` (red) | Fails validation — red border + error message below |
| Disabled | `Stroke/Default` + surface fill | Grayed out, not interactive (0.5 opacity) |

Semantic color tokens and spacing tokens are applied throughout.

---

## Structure

Each variant:
- **Label** — Poppins Medium, above the field
- **Field frame** — border-radius 8px, padding 8px, `Stroke/Default` border
  - **Input area** — text content, grows to fill space
  - **Resize handle** — `resize-filed` icon (node 2727:1168), bottom-right corner
- **Helper text** — 12px, below the field. Color changes per state.

---

## Resize Handle

Uses the `resize-filed` icon from the icon library (node 2727:1168). Sits in the bottom-right corner of the field frame. Communicates that the textarea height can be dragged to expand.

---

## Usage Notes

- Use for multi-line free-form input — notes, descriptions, messages
- Single-line input → use Text Field from the Fields component instead
- Always include a Label
- Helper text is optional but recommended for validation states
- Resize handle is always visible — do not hide it
