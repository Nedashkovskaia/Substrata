# Avatars & Company Logos

**Figma:** https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2582-14924
**Status:** Complete

---

## Person Avatars

Three types, all circular:

| Type | Description |
|---|---|
| Photo | Real user photo |
| Initials | Two-letter monogram (e.g. RG) on grey background |
| Default | Generic person icon on grey background |

**Sizes:** 7 sizes from large to tiny (exact px to be confirmed from component properties)

---

## Company Logos

**Component:** `src/components/ui/Logo.jsx`

Two variants, both with rounded square container:

| Variant | Background | Icon | Use case |
|---|---|---|---|
| `substrata` | `inverseSurface` (#18222f) | `//` mark in white | Substrata-side participants |
| `building` | `surfaceVariant` (#f5f7fa) | `company-state-filled.svg` | Prospect companies without a logo |

**Sizes:** `sm` (24px), `md` (32px), `lg` (40px), `xl` (52px)
**Shape:** `radius.sm` (8px) rounded square
**Border:** optional `border` prop — adds `outline` token ring via `boxShadow`
**Custom logo:** pass `src` prop to show a real company image instead of fallback icon

```jsx
<Logo variant="substrata" size="md" />
<Logo variant="building" size="lg" border />
<Logo src="/logos/acme.png" size="md" border />
```

---

## Person Avatars

**Component:** `src/components/ui/Avatar.jsx`

Three types, all circular:

| Type | Description |
|---|---|
| Photo | Real user photo (pass `src` prop) |
| Initials | Two-letter monogram on deterministic color background (pass `name` prop, no `src`) |
| Default | Generic person icon — not yet supported (no `src`, no `name`) |

**Sizes:** `sm` (24px), `md` (32px), `lg` (40px), `xl` (52px)
**Shape:** `border-radius: 50%` (full circle)
**Border:** optional `border` prop — adds `outline` token ring via `boxShadow`
**Online indicator:** optional `online` prop — shows green dot (`success` token) bottom-right

```jsx
<Avatar src="/photos/rachel.jpg" name="Rachel Perk" size="xl" border />
<Avatar name="Rachel Perk" size="md" online />
```

---

## Usage Notes

- Person avatars: used in Members tab, participant lists, meeting analysis, sharing
- Company logos: used in Relationship Overview left panel, My Relationships table
- Always pair a person avatar with their company logo in participant displays
- Default avatar shown when no photo is available — never show a broken image state
- Initials avatar used when photo not available but name is known
