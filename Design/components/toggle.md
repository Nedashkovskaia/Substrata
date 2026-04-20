# Toggle

**Figma:** https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=1-4
**Status:** Complete

---

## States

| State | Visual |
|---|---|
| Off | Grey track, handle left |
| On | Green track (`Success/Success`), handle right |
| Off — Disabled | Grey, reduced opacity, not interactive |
| On — Disabled | Green, reduced opacity, not interactive |

---

## Usage Notes

- Use for binary settings that take effect immediately (no confirm needed)
- On color: `Success/Success` (Green-50 `#10b981`)
- Off color: Neutral track
- Always pair with a label — never use a toggle without context
- Disabled state used when a setting is locked by plan tier or permissions
