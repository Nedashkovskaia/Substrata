# Pagination

**Figma:** https://www.figma.com/design/fOhyNIdIZtAuLOrZxj6f1u?node-id=2763-777
**Status:** Basic — single component, no variants

---

## Structure

Single full-width component. Three zones in a horizontal row:

| Zone | Content |
|---|---|
| Left | "Total: [N]" — total record count |
| Center | ‹ prev · page numbers · … · last page · next › |
| Right | "Show per Page: [N] ↓" — page size selector (dropdown) |

Active page number is visually distinct. Ellipsis (…) collapses the middle range when there are many pages.

---

## Usage Notes

- Used at the bottom of tables and list views
- Always show total count on the left — helps users orient in large datasets
- Ellipsis pattern: show first pages, gap, last page — never show all numbers on long sets
- "Show per Page" selector lets user control density — common values: 10, 20, 50
- Do not use pagination for infinite scroll contexts — those need a different pattern

