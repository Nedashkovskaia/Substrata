---
name: Avatar component spec
description: Exact size config for Avatar.jsx — ring width must equal white border width, font values per size, type/prop API
type: feedback
---

The Avatar component ring and white gap must be equal stroke width. Formula: `containerPx = px − 2 × borderWidth`.

**Why:** Figma design library uses a different ratio (ring = 2× white), but the actual visual requirement is 1:1 — colored ring and white gap must be the same thickness. Confirmed visually by Anastasia.

**How to apply:** Never revert to the Figma-measured containerPx values (16, 20, 24, 28, 32, 36, 52). Always use the corrected values below.

## Correct sizeConfig

| Size | containerPx | borderWidth | fontSize | fontWeight |
|------|-------------|-------------|----------|------------|
| 20px | 18          | 1           | 8        | 500        |
| 24px | 22          | 1           | 10       | 500        |
| 32px | 28          | 2           | 10       | 500        |
| 36px | 32          | 2           | 14       | 400        |
| 40px | 36          | 2           | 14       | 400        |
| 48px | 42          | 3           | 16       | 400        |
| 64px | 58          | 3           | 24       | 500        |

36px font is Body/Medium (14px/400) — same as 40px, NOT Label/Small.

## Prop API (from Figma design library)

```jsx
<Avatar
  size="40px"          // "20px"|"24px"|"32px"|"36px"|"40px"|"48px"|"64px"
  type="Image with Border"  // "No Border"|"Image with Border"|"Initials"|"Icon"
  src="/path/to/photo.jpg"  // for No Border and Image with Border
  name="Rachel Perk"        // used to derive initials for Initials type
  bgColor="#5243fa"         // optional: overrides onSurfaceDisabled ring color
  online                    // optional: green presence dot bottom-right
/>
```

## Ring color system (from Figma Participants panel)

- `#5243fa` (accent/purple) — Substrata team members
- `#ee72a3` (indicate/pink) — external/client contacts
- `color.onSurfaceDisabled` (#95a1b6) — default / unassigned

## Structure

- "No Border": outer circle (no bg, overflow:hidden) → image fills directly
- Ring types: outer circle (bg = ring color) → inner container (containerPx, white border, overflow:hidden) → image/initials/icon inside
