---
id: composition
subject: dm
chapter: functions
title: Composition, images and preimages
order: 2
prerequisites: [functions]
pyq_topics: [dm/sets]
est_minutes: 30
difficulty: medium
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every law is tried on all functions between small sets in _checks/dm/ch05_lessons.py and ch05_practice.py."
  - "PYQs: src/gate/questions.json (dm/sets); every key derived again in _checks/dm/ch05_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, chapter 2."
updated: "2026-12-23"
---

Do one function, then another. If the whole trip reaches every target, which of the two must be onto?
GATE has asked this again and again, with the letters changed each time. One picture with three
columns answers all of these questions.

## The composition is onto or one-one

**Spot it:** $h = f \circ g$ or $f(g(x))$, “h is onto”, “which must be true about g?”

In $g \circ f$ the function **next to x** goes first: $(g \circ f)(x) = g(f(x))$. Follow two arrows in
a row.

:::machine{#fig-two spec="dm-05-two" depth="quick"}
:::

**Rule:** if the trip is onto, the **second** function is onto. If the trip is one-one, the **first**
function is one-one. Nothing else is forced.

:::trap{#trap-letters title="The letters change places" depth="quick"}
Some questions write $f \circ g$, others $g \circ f$. Do not remember a letter. Mark the function that
goes first, then the one that goes last.
:::

:::trick{#trick-ends title="Last is onto, first is one-one" depth="quick"}
The last function makes the final hits. If the first one merges two inputs, nobody can part them again.

- **Works when:** the property is known of the whole trip and asked of one part.
- **Fails when:** the direction is reversed. A last function that is onto does not make the trip onto.
- **Example:** $f(g(x))$ is onto: f goes last, so f is onto. About g you know nothing.
:::

::::example{#ex-spare level="medium" title="A spare element in the middle" depth="quick"}
Give g and f so that $f(g(x))$ is onto, but g is not.

:::step{why="Put one more element into the middle than is needed."}
$g(1) = a$, $g(2) = b$, and c is missed. $f(a) = x$, $f(b) = y$, $f(c) = y$.
:::

:::answer
The trip hits x and y, so it is onto. g misses c. And here f is not one-one.
:::
::::

::::example{#ex-both view="row" level="easy" title="Both parts are one-one" adds="properties of both parts pass on to the trip" depth="quick"}
f and g are one-one. Is $g \circ f$? And if both are onto?

:::machine{#fig-both spec="dm-05-ex-both" depth="quick"}
:::

:::step{why="Two different inputs stay different after f, and again after g."}
For onto: each target has an arrow from the middle, and that middle element has one from the start.
:::

:::answer
**Yes** in both cases. So a composition of bijections is a bijection, with $(g \circ f)^{-1} = f^{-1} \circ g^{-1}$.
:::
::::

::::example{#ex-equal view="row" level="medium" title="All sets of the same finite size" adds="equal finite sizes force everything" depth="quick"}
A, B, C have 3 elements each, and $g \circ f$ is onto. What about f?

:::machine{#fig-equal spec="dm-05-ex-equal" depth="quick"}
:::

:::step{why="Between finite sets of equal size, onto and one-one are the same."}
The trip is onto, so it is one-one, so f is one-one, so f is onto. And g is onto anyway.
:::

:::answer
f and g are both **bijections**. A question that says “finite, $|A| = |B| = |C|$” changes the answer.
:::
::::

::::example{#ex-round view="row" level="gate" title="There and back again" adds="undoing on one side is not undoing on both" depth="quick"}
$f: A \to B$ and $g: B \to A$ satisfy $g(f(x)) = x$ for all x in A. Must f be a bijection? Must $f(g(y)) = y$?

:::machine{#fig-round spec="dm-05-ex-round" depth="quick"}
:::

:::step{why="The trip changes nothing, so it is one-one and onto. Use the rule."}
f is one-one, g is onto. B may have an extra element 3 with $g(3) = a$ and $f(a) = 1$.
:::

:::answer
**No** to both: here $f(g(3)) = 1$, not 3.
:::
::::

::::example{#ex-only-first view="row" level="gate" title="Onto trip, one-one last function" adds="one more property of the last function decides about the first" depth="quick"}
$g \circ f$ is onto and g is one-one. Show that f is onto.

:::step{why="Take any b in the middle and look at its image g(b)."}
The trip is onto, so $g(b) = g(f(a))$ for some a.
:::

:::answer
g is one-one, so $b = f(a)$. Every b is hit: f is **onto**.
:::
::::

Choose the first function yourself.

:::machine{#fig-try spec="dm-05-try-two" depth="quick"}
:::

:::pyq{id="cse-2025-1-cs-7" view="row" title="What must g be?" tests="trick-ends,ex-spare" depth="quick"}
:::
:::pyq{id="cse-2005-cs-43" view="row" title="h is onto" tests="trick-ends" depth="quick"}
:::
:::pyq{id="it-2005-cs-31" view="row" title="Three sets, three functions" tests="trick-ends" depth="quick"}
:::
:::practice{id="nx-dm-05-02-q01" view="row" title="The trip is one-one" depth="quick"}
:::
:::practice{id="nx-dm-05-02-q02" view="row" title="Equal sizes in the middle" depth="quick"}
:::

## Images and preimages of sets

**Spot it:** $f(E \cap F)$, $f^{-1}(S)$, or a function from subsets to subsets.

The **image** $f(E)$ is everything hit from E. The **preimage** $f^{-1}(S)$ is every input that lands
in S. It exists for every function, also when there is no inverse.

:::machine{#fig-images spec="dm-05-images" depth="quick"}
:::

Two different inputs can share a target. So $f(E \cap F)$ can be **smaller** than $f(E) \cap f(F)$.
On the way back nothing goes wrong:

:::machine{#fig-preimages spec="dm-05-preimages" depth="quick"}
:::

**Rule:** preimages keep ∪, ∩, − and complements. Images keep only ∪. If f is one-one, images keep ∩
and − too.

:::trick{#trick-merge title="Two inputs, one target" depth="quick"}
To refute a law about images, take $f(1) = f(2) = a$, with $E = \{1\}$ and $F = \{2\}$.

- **Works when:** the law is claimed for every function.
- **Fails when:** f is given as one-one: such an f does not exist then. For laws about $f(f^{-1}(D))$ take a target that nobody hits.
- **Example:** $|f(E \cup F)| = |f(E)| + |f(F)|$: 1 against 2. False.
:::

::::example{#ex-square level="medium" title="Squares again" depth="quick"}
$f(x) = x^2$, $E = \{-2, 0\}$, $F = \{0, 2\}$. Compare $f(E \cap F)$ with $f(E) \cap f(F)$.

:::step{why="First cut, then send."}
$E \cap F = \{0\}$, so $f(E \cap F) = \{0\}$.
:::

:::step{why="First send, then cut."}
$f(E) = \{4, 0\}$ and $f(F) = \{0, 4\}$ share both elements.
:::

:::answer
$\{0\} \subset \{0, 4\}$. The 4 came from two different inputs.
:::
::::

::::example{#ex-compute view="row" level="easy" title="Image and preimage of a small set" adds="a preimage can be empty or large, whatever the size of the set" depth="quick"}
$f(x) = x \bmod 3$ on $\{0, 1, \dots, 7\}$, with values in $\{0, 1, 2, 3\}$. Find $f(\{1, 4, 5\})$, $f^{-1}(\{1\})$ and $f^{-1}(\{3\})$.

:::step{why="Forward: collect the values, each once. Back: collect all inputs with that value."}
1 and 4 give 1, and 5 gives 2.
:::

:::answer
$\{1, 2\}$, then $\{1, 4, 7\}$, then $\varnothing$.
:::
::::

::::example{#ex-grow view="row" level="medium" title="There and back" adds="back from an image can bring extra inputs" depth="quick"}
Compare E with $f^{-1}(f(E))$.

:::machine{#fig-grow spec="dm-05-ex-grow" depth="quick"}
:::

:::step{why="Every x in E lands in f(E), so it comes back. Others may land there too."}
In the figure c shares its target with b.
:::

:::answer
$E \subseteq f^{-1}(f(E))$ always. Equal for every E exactly when f is **one-one**.
:::
::::

::::example{#ex-shrink view="row" level="gate" title="Back and there" adds="targets that nobody hits get lost" depth="quick"}
Compare D with $f(f^{-1}(D))$, for a set D of targets.

:::machine{#fig-shrink spec="dm-05-ex-shrink" depth="quick"}
:::

:::step{why="We take the inputs that land in D and send them again. They land in D."}
A member of D without an arrow never comes back.
:::

:::answer
$f(f^{-1}(D)) \subseteq D$ always. Equal for every D exactly when f is **onto**.
:::
::::

::::example{#ex-minus view="row" level="gate" title="The image of a difference" adds="for − the image can be larger than expected" depth="quick"}
Which holds for every function: $f(E - F) \subseteq f(E) - f(F)$ or $f(E) - f(F) \subseteq f(E - F)$?

:::step{why="Try the merging function: f(1) = f(2) = a, E = {1}, F = {2}."}
$f(E - F) = \{a\}$, but $f(E) - f(F) = \varnothing$. The first is refuted.
:::

:::step{why="A target in f(E) and not in f(F) comes from some x in E. That x cannot be in F."}
So it is in $f(E - F)$.
:::

:::answer
The **second**. With a one-one f both hold.
:::
::::

:::pyq{id="cse-2014-3-cs-2" view="row" title="Which law always holds?" tests="fig-preimages,trick-merge" depth="quick"}
:::
:::pyq{id="cse-2003-cs-37" view="row" title="From subsets to subsets and back" tests="ex-shrink" depth="quick"}
:::
:::pyq{id="cse-2001-a-28" view="row" title="Union and intersection of images" tests="fig-images,trick-merge" depth="quick"}
:::
:::practice{id="nx-dm-05-02-q03" view="row" title="Three laws about one function" depth="quick"}
:::
:::practice{id="nx-dm-05-02-q04" view="row" title="How many inputs land there?" depth="quick"}
:::
:::practice{id="nx-dm-05-02-q05" view="row" title="When f is one-one" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $(g \circ f)(x) = g(f(x))$: the function next to x goes first.
- Trip onto: the **last** function is onto. Trip one-one: the **first** is one-one.
- Nothing else is forced, unless the sets are finite and equally large.
- $f(E \cup F) = f(E) \cup f(F)$, but $f(E \cap F) \subseteq f(E) \cap f(F)$.
- Preimages keep every set operation, for every function.
- $E \subseteq f^{-1}(f(E))$, equal for one-one f. $f(f^{-1}(D)) \subseteq D$, equal for onto f.
:::

Next: [How many functions are there?](lesson:counting-functions).
