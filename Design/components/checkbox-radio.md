# Checkbox & Radio Buttons

**Figma:** https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2674-10630
**Status:** Complete

---

## Checkbox

**States:** Default · Checked · Indeterminate
**Interaction states:** Normal · Hover · Disabled (3 columns)

| State | Description |
|---|---|
| Default | Empty box — unselected |
| Checked | Filled with checkmark |
| Indeterminate | Partially selected (e.g. parent of mixed children) |

**Label toggle:** Can be used with or without a label.

---

## Radio Button

**States:** Default · Checked
**Interaction states:** Normal · Hover · Disabled

| State | Description |
|---|---|
| Default | Empty circle — unselected |
| Checked | Filled circle — selected |

**Label toggle:** Can be used with or without a label.

---

## Usage Notes

- **Checkbox:** Use for multi-select — user can pick multiple options
- **Radio:** Use for single-select — only one option can be active at a time
- Indeterminate state is for parent checkboxes in a tree/group with mixed selection
- Always use with a label in forms — icon-only acceptable only in table row selectors
- Active/checked color: `Information/Information` (Blue-50 `#537bff`)
