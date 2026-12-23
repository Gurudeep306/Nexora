---
id: sets
subject: dm
chapter: sets-and-proofs
title: Sets, power sets and counting subsets
order: 1
prerequisites: []
pyq_topics: [dm/sets, dm/combinatorics]
est_minutes: 35
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out in _checks/dm/ch03_lessons.py and ch03_practice.py."
  - "PYQs: src/gate/questions.json (dm/sets, dm/combinatorics); every key derived again in _checks/dm/ch03_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, chapter 2."
updated: "2026-12-23"
---

A set can hold numbers, and it can hold other sets. Most lost marks on sets come from one pair of
braces read too fast. By the end of this lesson you can tell ∈ from ⊆ at a glance, and count subsets
and pairs of subsets in one line.

## Element or subset?

**Spot it:** sets inside braces, with ∈ and ⊆ in the statements.

Open **one** pair of braces, the outer one. Whatever stands between its commas is an element, even
if it is a set itself.

:::machine{#fig-boxes spec="dm-03-boxes" depth="quick"}
:::

So the two questions are different. $x \in A$ asks: does $x$ stand on the first level, exactly as
written? $X \subseteq A$ asks: do all elements **of X** stand there?

:::trap{#trap-empty title="The empty set" depth="quick"}
$\varnothing \subseteq A$ holds for **every** set A. $\varnothing \in A$ holds only when ∅ is
written there. And $\{\varnothing\}$ is not empty: it has one element.
:::

:::trick{#trick-braces title="Take the braces off" depth="quick"}
For $\subseteq$, remove the outer braces of the left set and look up what falls out. For $\in$, look up the whole thing, braces included.

- **Works when:** the right set is written out as a list.
- **Fails when:** the right set is $P(A)$. Its elements are not listed, so first translate: $X \in P(A)$ means $X \subseteq A$.
- **Example:** $\{1\} \subseteq \{1, \{2\}\}$: out falls 1, and 1 is there. True.
:::

::::example{#ex-both level="easy" title="Both at once" depth="quick"}
Let $A = \{a, \{a\}\}$. Is $\{a\}$ an element of A, a subset of A, both or neither?

:::step{why="∈ looks for the whole thing on the first level."}
$\{a\}$ is the second element of A. So $\{a\} \in A$.
:::

:::step{why="⊆ takes the braces off and looks up what is inside."}
Out falls $a$, the first element of A. So $\{a\} \subseteq A$.
:::

:::answer
**Both.** Two different elements of A made the two answers true.
:::
::::

::::example{#ex-empty view="row" level="easy" title="A box that holds an empty box" adds="the empty set can be an element like any other thing" depth="quick"}
Which are true: $\varnothing \in \{\varnothing\}$, $\varnothing \subseteq \{\varnothing\}$, $\varnothing \in \varnothing$?

:::machine{#fig-empty spec="dm-03-ex-empty" depth="quick"}
:::

:::step{why="The set {∅} has one element, and it is ∅."}
The first is true. The second is true for any set on the right side.
:::

:::answer
The first two. The third is **false**: the empty set has no elements at all.
:::
::::

::::example{#ex-chain view="row" level="medium" title="An element of an element" adds="∈ does not pass through two levels, ⊆ does" depth="quick"}
If $x \in B$ and $B \in C$, must $x \in C$? What if every ∈ is replaced by ⊆?

:::machine{#fig-chain spec="dm-03-ex-chain" depth="quick"}
:::

:::step{why="One example that breaks it is enough to refuse “must”."}
Take $x = 1$, $B = \{1\}$, $C = \{\{1\}\}$. The only element of C is $\{1\}$, so $1 \notin C$.
:::

:::answer
**No** for ∈. **Yes** for ⊆: if B holds all of X and C holds all of B, then C holds all of X.
:::
::::

::::example{#ex-own view="row" level="gate" title="Every element is also a subset" adds="a set can meet its own power set in more than ∅" depth="quick"}
Let $S = \{\varnothing, \{\varnothing\}\}$. How many elements does $S \cap P(S)$ have?

:::step{why="An element of P(S) is a subset of S. So test each element of S for ⊆."}
$\varnothing \subseteq S$ always. $\{\varnothing\} \subseteq S$, because $\varnothing \in S$.
:::

:::answer
**2**: all of S. The same happens one level higher, with $\{\varnothing, \{\varnothing\}, \{\varnothing, \{\varnothing\}\}\}$.
:::

:::machine{#fig-own spec="dm-03-ex-own" depth="quick"}
:::
::::

Now sort the cards yourself.

:::machine{#fig-tray spec="dm-03-try-tray" depth="quick"}
:::

:::pyq{id="cse-2015-1-cs-16" view="row" title="Four statements about a power set" tests="ex-both,trick-braces" depth="quick"}
:::
:::pyq{id="cse-2000-a-2-6" view="row" title="Powersets of powersets" tests="ex-own" depth="quick"}
:::
:::pyq{id="cse-1995-a-20" view="row" title="Count the elements first" tests="ex-tower" depth="quick"}
:::

:::note{#note-2000 title="About GATE 2000" depth="quick"}
B is the accepted key, but “always” is too strong: for $S = \{\varnothing\}$ the intersection is
$\{\varnothing, \{\varnothing\}\}$. A, C and D fail for $S = \{1\}$, so mark B.
:::
:::practice{id="nx-dm-03-01-q01" view="row" title="Which statements are true?" depth="quick"}
:::
:::practice{id="nx-dm-03-01-q02" view="row" title="Elements that are also subsets" depth="quick"}
:::

## The power set and its size

**Spot it:** “power set of…”, or $2^A$ where A is a set.

$P(A)$ is the set of **all subsets** of A. Let the elements come in one by one and watch the list.

:::machine{#fig-power spec="dm-03-power" depth="quick"}
:::

**Rule:** $|P(A)| = 2^{|A|}$. Each element is in or out: two choices, once per element.

:::trick{#trick-commas title="Count the outer commas" depth="quick"}
Only the **number** of elements matters, never what they look like. Count the commas on the first level, add 1, and put the result into the exponent.

- **Works when:** the elements are all different and there is at least one.
- **Fails when:** something is repeated: $\{1, 1, 2\}$ has 2 elements, not 3. And $\varnothing$ has 0, not 1.
- **Example:** $\{\{1, 2, 3\}, \{4\}, 5\}$: two outer commas, 3 elements, 8 subsets.
:::

::::example{#ex-list level="easy" title="Write one out" depth="quick"}
List $P(A)$ for $A = \{\varnothing, \{\varnothing\}\}$.

:::step{why="Two elements give 2² = 4 subsets, so we know when to stop."}
None: $\varnothing$. One: $\{\varnothing\}$ and $\{\{\varnothing\}\}$. Both: $\{\varnothing, \{\varnothing\}\}$.
:::

:::answer
$\{\varnothing,\ \{\varnothing\},\ \{\{\varnothing\}\},\ \{\varnothing, \{\varnothing\}\}\}$, with 4 elements.
:::
::::

::::example{#ex-inout view="row" level="easy" title="One must be in, one must stay out" adds="a fixed element has one choice, not two" depth="quick"}
How many subsets of $\{1, 2, 3, 4\}$ contain 1 but not 2?

:::machine{#fig-inout spec="dm-03-ex-inout" depth="quick"}
:::

:::step{why="Only free elements bring a factor 2."}
1 and 2 are settled. 3 and 4 are free.
:::

:::answer
$2^2 = 4$ subsets.
:::
::::

::::example{#ex-tower view="row" level="medium" title="A power set of a power set" adds="the size of one level is the exponent of the next" depth="quick"}
How many elements does $P(P(P(\varnothing)))$ have?

:::step{why="Work from the inside. Each size goes into the next exponent."}
$|\varnothing| = 0$, so $|P(\varnothing)| = 2^0 = 1$, then $2^1 = 2$, then $2^2 = 4$.
:::

:::answer
**4**. The figure opens it: ∅ and three more, each a subset of $\{\varnothing, \{\varnothing\}\}$.
:::

:::machine{#fig-tower spec="dm-03-ex-tower" depth="quick"}
:::
::::

::::example{#ex-toggle view="row" level="gate" title="Subsets with an even number of elements" adds="partners that differ in one element split all subsets in half" depth="quick"}
How many subsets of an n-element set ($n \ge 1$) have an even number of elements?

:::machine{#fig-toggle spec="dm-03-ex-toggle" depth="quick"}
:::

:::step{why="Putting one fixed element in, or taking it out, changes the size by exactly 1."}
Every even subset gets an odd partner, and every odd one an even partner.
:::

:::answer
Half of all: $2^{n-1}$. For $n = 10$ that is **512**.
:::
::::

:::pyq{id="cse-2015-2-cs-18" view="row" title="From 0 to 10" tests="trick-commas" depth="quick"}
:::
:::pyq{id="cse-2001-b-51-a" view="row" title="Power set of an intersection" tests="trick-braces" depth="quick"}
:::
:::pyq{id="cse-1993-ii-a-8-4" view="row" title="The power set of A × A" tests="ex-tower" depth="quick"}
:::
:::practice{id="nx-dm-03-01-q03" view="row" title="Two fixed, the rest free" depth="quick"}
:::
:::practice{id="nx-dm-03-01-q04" view="row" title="Two power sets that overlap" depth="quick"}
:::

## Pairs of subsets

**Spot it:** “how many pairs (A, B) of subsets of S with…”

Do not choose A first and then B. Ask **one element** at a time where it may stand: in both sets,
only in A, only in B, or in neither. The condition closes some of these places.

:::machine{#fig-pairs spec="dm-03-pairs" depth="quick"}
:::

**Rule:** if $c$ places stay open to each element, there are $c^n$ pairs. With no condition $c = 4$;
with $A \subseteq B$ only three places are left.

:::trick{#trick-places title="Count the open places, then raise" depth="quick"}
Name the places one element may take. That number, to the power $|S|$, is the answer. The question about sets has become a question about one element.

- **Works when:** the condition can be checked for each element alone: ⊆, disjoint, union equal to S.
- **Fails when:** the condition speaks about **sizes**. $|A| = |B|$ is not checked element by element: for $|S| = 2$ there are 6 pairs, and no power fits.
- **Example:** $A \cap B = \varnothing$ and $|S| = 6$: $3^6 = 729$.
:::

::::example{#ex-disjoint level="medium" title="Pairs with nothing in common" depth="quick"}
S has 4 elements. How many pairs $(A, B)$ of subsets have $A \cap B = \varnothing$?

:::step{why="Only the place “in both” breaks the condition."}
Open: only in A, only in B, in neither. Three places.
:::

:::step{why="The elements choose without looking at each other."}
$3 \cdot 3 \cdot 3 \cdot 3$
:::

:::answer
$3^4 = 81$ pairs.
:::
::::

::::example{#ex-tree view="row" level="easy" title="All pairs for two elements" adds="a list that shows why the choices multiply" depth="quick"}
List all pairs $A \subseteq B$ of subsets of $\{1, 2\}$.

:::machine{#fig-tree spec="dm-03-ex-tree" depth="quick"}
:::

:::step{why="Three places for 1, and for each of them three places for 2."}
Every path through the tree gives one pair, and no pair comes twice.
:::

:::answer
$3 \cdot 3 = 9$ pairs.
:::
::::

::::example{#ex-proper view="row" level="medium" title="B must be strictly larger" adds="a condition on the whole set is taken away at the end" depth="quick"}
S has 4 elements. How many pairs have $A \subset B$ with $A \ne B$?

:::step{why="“Not equal” cannot be checked for one element alone. So count ⊆ first."}
$A \subseteq B$: $3^4 = 81$ pairs. With $A = B$ there are $2^4 = 16$.
:::

:::answer
$81 - 16 = 65$ pairs.
:::

:::machine{#fig-proper spec="dm-03-ex-proper" depth="quick"}
:::
::::

::::example{#ex-three-sets view="row" level="medium" title="A chain of three sets" adds="with three sets an element only chooses where it joins the chain" depth="quick"}
S has 5 elements. How many triples have $A \subseteq B \subseteq C \subseteq S$?

:::step{why="Once an element is in a set, it is in all later ones. So only its first set matters."}
It joins at A, at B, at C, or never: 4 places.
:::

:::answer
$4^5 = 1024$ triples. For a chain of $k$ sets it is $(k + 1)^n$.
:::
::::

::::example{#ex-meet view="row" level="gate" title="Exactly one common element" adds="one special element is chosen first, the rest share the open places" depth="quick"}
S has 4 elements. How many pairs have $|A \cap B| = 1$?

:::machine{#fig-meet spec="dm-03-ex-meet" depth="quick"}
:::

:::step{why="A size is asked, so first decide which element is the shared one."}
4 ways. Each of the other 3 elements must avoid “in both”: $3^3 = 27$.
:::

:::answer
$4 \cdot 27 = 108$ pairs. In general $n \cdot 3^{n-1}$.
:::
::::

:::pyq{id="cse-2021-2-cs-50" view="row" title="One set inside the other" tests="ex-tree,trick-places" depth="quick"}
:::
:::practice{id="nx-dm-03-01-q05" view="row" title="Together they make up S" depth="quick"}
:::
:::practice{id="nx-dm-03-01-q06" view="row" title="Disjoint and not empty" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $x \in A$: look for $x$ with its braces. $X \subseteq A$: take the braces off, look for what is inside.
- ∅ is a subset of every set, but an element only where it is written.
- $X \in P(A)$ means $X \subseteq A$.
- $|P(A)| = 2^{|A|}$. A fixed element brings the factor 1, a free one the factor 2.
- Pairs of subsets: count the open places of **one** element, then raise to $|S|$. $A \subseteq B$: $3^n$.
- A condition on sizes: choose the special elements first, or subtract at the end.
:::

Next: [Simplify and compare set expressions](lesson:set-identities).
