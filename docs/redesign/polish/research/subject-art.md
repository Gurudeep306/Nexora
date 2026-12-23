# Subject pictures: research note (2026-12-20)

The owner's ask: the subject and course pictures should be "made the best
possible, meaningfully and premiumly", and each should relate to its own
subject. Before this, `SubjectArt` picked one of twelve abstract compositions
by a hash of the subject's id, so a picture said nothing about its subject,
and three streams shared blue and three shared orange.

## What we looked at

| Source | What it showed | What we took |
|---|---|---|
| Brilliant's course tiles (measured on brilliant.org, `finish.md`) | Each course has a flat picture of overlapping solid shapes that shows the course's idea; Brilliant's own artists drew them ([ustwo case study](https://ustwo.com/work/brilliant)) | The idea: one picture per course that shows the subject, in flat solid shapes. Nothing copied |
| Open illustration sets: Open Peeps, Humaaans, Open Doodles, unDraw, IRA Design, Openclipart, FreeSVG ([round-up](https://allsvgicons.com/blog/free-cc0-illustrations-commercial-use/)) | Free (CC0 or MIT) sets of people and general tech scenes | Not used: none covers computer-science subjects (networks, compilers, logic gates, automata), and mixing sets would break the one look |
| Paid icon and illustration packs (Iconscout, Icons8, Adobe Stock) | Ready "computer science" packs | Not used: they cost money or need a credit, and their styles don't match our tones |
| Language logos (Python, Java, Go, Rust …) | The usual way sites mark a language | Not used: they are trademarks with usage rules; each language shows an idea of the language instead |

So the pictures are drawn in code, in the site's own tones, which no
published set could give us.

## The set's rules (`client/src/components/ink/subject-art/motifs.tsx`)

- One drawing per subject that shows the subject itself: a logic gate for
  Digital Logic, the memory pyramid for Computer Organisation, an automaton
  for Theory of Computation, tokens becoming a parse tree for Compiler Design,
  the primes from 1 to 25 for Number Theory, Newton's tangents for Numerical
  Methods, a qubit on the Bloch sphere for Quantum Computing, and so on (66
  subjects, plus GATE's old-syllabus row; GATE's `pds`, `pdsa`, `db` and `dbw`
  reuse the matching subject's drawing).
- A 64 × 64 box on a tile of the family's tint (Radix step 3). Four tones of
  one hue: soft (a mix of step 9 and the tint), solid (step 9), deep (step 11)
  and the card's own colour for cut-outs. The same drawing works in light and
  dark because every tone comes from the theme.
- Shapes only: no text, letters, logos, gradients, images or filters. Strokes
  are 2.5 to 5 wide with round ends, so a drawing still reads at 32 px.
- Each stream has its own hue (`STREAM_HUES` in `SubjectArt.tsx`): Core CS
  blue, Mathematics violet, AI & Data pink, Languages orange, Web & App cyan,
  Software Engineering jade, Systems & Cloud indigo, Security ruby, Theory &
  Frontier amber. GATE pages keep GATE's amber.
- Decorative: `aria-hidden`; the subject's name is always written beside it.

## Where they show

- Courses (cards and shelf rows), GATE → Past questions and GATE → Lessons, as
  before.
- New: beside the title on every subject page (in the page header's tile
  place), and on Home's "Continue learning" card for the subject being
  continued.

`tests/subject-art.test.js` checks that every Courses subject and every GATE
subject has a drawing, that no two subjects share one, that the drawings keep
the rules above, and that no two streams share a hue.
