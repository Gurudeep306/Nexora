# Empty states and problem sets (polish sweep, 2026-12-21)

## Empty states
Source: shadcn/ui's `Empty` component (https://ui.shadcn.com/docs/components/base/empty).
It centres a media tile (an icon in a soft square), a title, a short
description and the actions, with no card around them. Our kit's
`EmptyState` already had the same parts but showed them left-aligned inside a
box on many pages, which read like a leftover panel. Page empty states now
follow shadcn's layout: centred, no box, a 56px glyph tile tinted with the
page's area colour (`--area-tint`), and the description balanced
(`styles/ink-premium.css`). Empty states inside a panel or sheet keep their
own ground.

## Problems → Sets
Before: two-line rows squeezed into the table's 44px height, a 2px grey rule
for progress, and an "Updated" column that was all dashes for built-in lists.
Companies sat in a four-column grid per letter, so a letter with one company
left three empty columns.

After (`pages/problems/ProblemSetsInk.tsx`, `problems-ink.css`):
- Rows are 60px (48px compact). Each starts with a quiet monogram tile ("B75",
  "N150"), shadcn's `Item` media slot pattern, so a long list scans by shape.
- Progress is a 4px rounded bar in the area colour, green when finished, with
  the percent once started.
- The Updated column shows only when some set has a date.
- Companies flow like a dictionary index (CSS columns, `break-inside: avoid`),
  so letters pack with no empty columns. On a phone it is one column.
