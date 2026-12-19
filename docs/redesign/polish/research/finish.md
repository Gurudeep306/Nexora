# The finish layer: research note (lane C2, 2026-12-18)

The owner's brief: make the app look like Brilliant's level of finish ("look
like that, don't restructure everything"; the landing page is separate work).
The owner allowed brilliant.org on this environment's network so it could be
studied directly.

## Measured from brilliant.org (computed styles, 2026-12-18)

| Part | Brilliant |
|---|---|
| Page | Warm off-white ground; white cards on it |
| Cards | A soft 2px edge (`rgba(0,0,0,0.1)`), large corners, a lot of air |
| Buttons | Pills (`border-radius: 54px`), 16px × 24px padding, weight 500–600; the quiet one has a 2px outline, the main one is solid |
| Chips | Pills with a 2px outline; the chosen one is a light tint with a 2px coloured edge |
| Type | A serif for the big display headings; a clean sans everywhere else |

Supporting reading: the tactile, rounded button style in learning apps
([Josh Comeau, 3D button](https://www.joshwcomeau.com/animation/3d-button/);
[Duolingo's design system, unofficial](https://open-design.ai/systems/duolingo/)),
and Linear's rule that navigation recedes
([Linear](https://linear.app/now/behind-the-latest-design-refresh)).

## What we changed (look only, `styles/ink-finish.css`)

- Light: warm ground `#F5F4F1`, second surface `#EFEEEA`, hairline `#E6E4DF`.
  Text contrast stays above 4.5:1 (`#636870` on the ground is 5.0:1).
- Depth: cards get a soft 2px edge instead of a drop shadow, in both modes.
- Corners: the tokens move to 10px small and 16px medium (cards); no rule sets a corner above them.
- Buttons: pills, weight 600; secondary becomes outlined (2px).
- Chips and badges: pills; a chosen toggle is its area's tint with a 2px edge.
- The page's one big title is set in the reading serif (Newsreader).

Scope: the app (`data-shell-sidebar` from the shell, `data-shell-admin` from
Admin). Landing and sign-in are left as they are. We used no Brilliant
assets, fonts or code: only the measured proportions.

## Round 2: further than the reference (owner: "improvise it way ahead")

- **Subject art** (`components/ink/SubjectArt.tsx`): every subject gets its
  own geometric picture, drawn in code from its id (12 compositions, turned and
  mirrored by a hash, in three tones of its stream's hue). Brilliant's course
  icons inspired it, but nothing is copied. Plain SVG, no gradients, hidden
  from screen readers.
- **Pressable**: the main button stands on a 2px edge and sinks onto it when
  pressed. Link cards rise 2px under the pointer. Both stay still under
  reduced motion.
- **The answer moment** (GATE practice and lesson checks): options are white
  rows with a 2px edge. A right answer fills green and settles with one small
  pulse; a wrong pick turns red with a short nudge. The verdict is a tinted
  card whose check mark draws itself. Icon and word always come with the
  colour, following research on quiz feedback that shows both answers and
  never uses colour alone
  ([screensdesign](https://screensdesign.com/articles/mobile-quiz-wrong-answer-feedback-ux/);
  [CMU, 2026](https://www.cmu.edu/news/stories/archives/2026/may/design-tweaks-that-keep-students-learning)).
- **Compact Home** (owner: "the homepage boxes are big"): shorter number
  cards, Start here kept to two lines, and launch tiles as one row each.

## Round 3: the sweep (every page but Profile, which the owner is redoing)

All 33 pages listed in Explore, plus Home, a subject, the daily question,
Admin, Settings and the Motion lab, were captured in light and dark and
compared side by side. All load with no errors and none shows Page not found.
The animation tests pass (56).
Fixed: lists drawn as bare rows on the page now sit on a card like everything
else (GATE Lessons, Past questions, Tests, AI courses, Languages), and the
Inbox header gets its tile.

## Round 4: GATE practice in the finish layer (2026-12-19)

Measured on the practice page in light, dark and at 390 px, then fixed to the
rules above (no new direction):

- The subject and topic take their own line under the paper line, so a long
  topic no longer breaks the line with a stray dot; on phones the timer and
  icons take the row under it.
- The timer sits with the bookmark as a small filled pill, not alone at the
  end of the action row.
- Check and Next question are pills that stand on an edge and sink when
  pressed, like the main button everywhere else.
- "How sure were you?" is three pill chips that say when the question comes
  back ("Guessed · back in 1 day"); the note by Next says "Back for review in
  3 days" in the interface face, not code type. "+1 mark" is singular.
- Handwritten working's add button is a quiet outlined pill, so Check or Next
  stays the one primary; the empty states of handwritten working and video
  explanations are filled wells instead of dashed boxes.
- The folded solution is a filled bar ("Solution · Read the reasoning").
- Similar questions: no code type, "Set 1", "2 marks", two whole lines.
