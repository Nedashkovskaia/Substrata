# Banner & Toast

**Figma:** https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2747-10583
**Status:** Complete ✔️

---

## Banner

**Figma node:** 2753:908 · 10 variants

Two types, 5 semantic states each.

### Types

| Type | Description |
|---|---|
| Global | Full-width bar — sits at page/section top. Used for system-wide messages. |
| Inline | Card with title + description — contextual, sits within a content area. |

### States

| State | Color | Semantic token | Use for |
|---|---|---|---|
| Success | Green | `Success` | Confirmation, completed action |
| Accent | Blue/Purple | `Accent` | Informational, tips, new features |
| Neutral | Light | `Tertiary` | General non-critical messages |
| Warning | Yellow/Orange | `Secondary` | Caution, attention needed |
| Danger | Red | `Attention` | Errors, destructive actions, critical alerts |

### Global Banner Structure
Icon + **Banner Title** + action link (Install it now ↗) + secondary link (Learn More ↗) + × close

### Inline Banner Structure
Icon + **Title** + description text + × close

---

## Toast

**Figma node:** 2762:156 · 5 variants · 252×88px

Short-lived notification that appears on top of the UI, auto-dismisses.

### States

| State | Color | Use for |
|---|---|---|
| Success | Green | Action completed successfully |
| Neutral | Light | General feedback |
| Accent | Blue/Purple | Info, tips |
| Warning | Yellow | Caution (⚠ named "State4" in Figma — rename to Warning) |
| Danger | Red | Error or failure (⚠ named "State5" in Figma — rename to Danger) |

### Toast Structure
Icon + **Title** + description text + link ↗ + × close

---

## Usage Notes

- **Banner vs Toast:** Banner is persistent and part of the layout. Toast is temporary and overlaid.
- **Global Banner:** for product-level messages (onboarding, billing alerts, feature announcements) — always at the very top
- **Inline Banner:** for contextual feedback within a specific section or form
- **Toast:** for immediate feedback after a user action (saved, sent, failed) — auto-dismiss after 3–5s, always dismissable
- Do not stack multiple toasts — queue them
- Always include an × close on banners — never force the user to act to dismiss
- Use Danger only for genuine errors or destructive consequences — not for warnings

