---
id: dependency-preservation
subject: dbms
chapter: normal-forms
title: Dependency preservation
order: 6
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures, worked out from the definitions by _checks/dbms/ch08_lessons.py, ch08_tricks.py and ch08_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch08_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-25"
---

You cut a table, and the join gives back every row. Good. Then a clerk enters 1180 for one 3A seat of train 29205 and 1200 for the next one. No table complains. The rule “one fare for a class of a
train” was there before the cut. Where has it gone?

:::why{#why}
- **The problem:** The rule `train_no, class → amount` speaks about three columns. The cut put the class of a seat into one table and its amount into another.
- **The obvious way:** Join the parts after every insert and look at the result.
- **Where it hurts:** One new row would cost a join of whole tables. Nobody pays that.
- **The idea:** Let each part check the arrows that it can see. A rule is safe if these small checks together force it.
:::

:::terms{#terms}
- **Projection:** The arrows that hold inside a part, also the implied ones. Written $F_i$.
- **Dependency preserving:** The arrows of all parts together imply every old arrow: $(F_1 \cup \dots \cup F_k)^+ = F^+$.
- **Lost dependency:** An old arrow that the parts together cannot prove.
- **Local check:** A check that looks into one table only.
:::

## What does a part still see?

A part has only its own columns. Yet it sees more than the arrows written in the list.

:::machine{#fig-sees spec="dbms-08-sees" depth="quick"}
:::

- $C \to A$ lies in no part. Still $BC$ sees $C \to B$, since the way over $A$ leads there.
- $AB$ sees $B \to A$ in the same way.
- Together: $C \to B$ and $B \to A$. So $C \to A$ is safe.

## Must an arrow lie inside one part?

1. **Demand that each arrow fits into one part.** *Too strict:* $C \to A$ fits nowhere and is safe all the same.
2. **Work out all arrows of all parts.** *Right, and too long:* a part with 5 columns has 31 left sides.
3. **Follow one arrow only.** Start with its left side. Let each part add what it can see, and go round until nothing is new. Is the right side in the bag? Then it is kept.

The third way never writes a projection down. That makes it fit for the exam.

:::proof{#round-trip of="the walk through the parts" depth="deep"}
Let $Z$ be the bag. A part $R_i$ sees only $Z \cap R_i$. Inside $R$ this gives $(Z \cap R_i)^+$, and the part can hold only its share of it, $(Z \cap R_i)^+ \cap R_i$.

So $Z \cap R_i \to (Z \cap R_i)^+ \cap R_i$ is an arrow of $F_i$, and each step uses only arrows of the parts. In the other direction, every arrow of $F_i$ that could fire is covered by such a step. So the
bag at the end is the closure under $F_1 \cup \dots \cup F_k$.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A chain of offices. No office knows the whole rule. But the first knows that the form needs a stamp, the second that the stamp needs a signature. If every link is watched by someone, the
whole rule is watched.
:::

:::world{#world}
- **Constraints:** `PRIMARY KEY` and `UNIQUE` look into one table. A rule across tables needs a trigger or a check in the program.
- **Two services:** If two programs each own a part, a rule across both is hard to keep. Teams cut so that such rules stay in one place.
- **Trade:** Many keep a table in 3NF, with a few copies, so that the database itself can guard an important rule.
:::

## Is it preserved?

**Picture it:** take one arrow and walk with its left side from part to part. In each part you may pick up what this part can prove. Walk round again whenever your bag has grown. Do you
come home with the right side?

:::machine{#fig-preserved spec="dbms-08-preserved" depth="quick"}
:::

:::note{#rule-kept title="Rule: one step of the walk" depth="quick"}
$$Z := Z \cup \big( (Z \cap R_i)^+ \cap R_i \big)$$

Begin with $Z = X$ and repeat over all parts until $Z$ stays the same. $X \to Y$ is preserved exactly if $Y \subseteq Z$. The closure inside is taken with **all** old arrows.
:::

::::example{#ex-preserved level="medium" title="Which arrow is lost?" depth="quick"}
$R(A, B, C, D)$ with $A \to B$, $BC \to D$ is cut into $AB$ and $ACD$. Are both arrows kept?


:::step{why="$A \to B$ lies inside $AB$."}
kept
:::

:::step{why="$BC \to D$ lies in no part. Start with $Z = BC$."}
$AB$ sees $B$: $B^+ = B$. $ACD$ sees $C$: $C^+ = C$
:::

:::step{why="Nothing was added."}
$D \notin Z$
:::

:::answer
**$BC \to D$ is lost.** In its place $ACD$ sees $AC \to D$, which is weaker.
:::
::::

**Spot it:** “dependency preserving”, “which dependencies are not preserved?”

:::trick{#trick-inside-first title="Tick what lies inside, walk with the rest" depth="quick"}
Tick each arrow whose letters all lie in one part. Only for the others you do the walk.

- **Works when:** the arrows are few and the parts are given.
- **Fails when:** you stop after ticking and call the rest lost: $C \to A$ over $B$ is kept without lying in a part.
- **Example:** parts $LMNP$, $MO$: $M \to O$, $P \to L$, $L \to MN$ are ticked. Only $NO \to P$ needs the walk, and it is lost.
:::

::::example{#ex-inside view="row" level="easy" title="All inside" adds="tick, and you are done" depth="quick"}
$R(A, B, C, D)$ with $A \to BC$, $C \to D$, parts $ABC$ and $CD$. Preserving?


:::step{why="$A \to BC$ lies in $ABC$, $C \to D$ in $CD$."}
both ticked
:::

:::answer
**Yes.**
:::
::::

::::example{#ex-around view="row" level="medium" title="The arrow over the middle" adds="an implied arrow needs no home" depth="quick"}
$R(A, B, C)$ with $A \to B$, $B \to C$, $A \to C$, parts $AB$ and $BC$. Where is $A \to C$ checked?


:::step{why="It lies in no part. Walk: $Z = A$, part $AB$ adds $B$, part $BC$ adds $C$."}
$C \in Z$
:::

:::answer
**Kept**, by the two others together.
:::

:::machine{#fig-x-around spec="dbms-08-ex-around" depth="quick"}
:::
::::

::::example{#ex-lost view="row" level="gate" title="A left side torn apart" adds="two halves of a left side cannot fire" depth="quick"}
$R(A, B, C, D)$ with $AB \to C$, $C \to D$, $D \to A$, parts $BC$, $CD$, $AD$. Which arrows are lost?


:::step{why="$C \to D$ and $D \to A$ lie inside."}
kept
:::

:::step{why="$AB$ lies in no part. $BC$ sees only $B$, $AD$ sees only $A$."}
Neither gives anything new.
:::

:::answer
**$AB \to C$ is lost.**
:::

:::machine{#fig-x-lost spec="dbms-08-ex-lost" depth="quick"}
:::
::::

:::pyq{id="it-2008-it-61" view="row" title="A circle over three parts" tests="trick-inside-first" depth="quick"}
:::
:::pyq{id="cse-2002-b-64-b" view="row" title="Which one is lost?" tests="rule-kept" depth="quick"}
:::
:::practice{id="nx-dbms-08-06-q01" view="row" title="Which arrow is lost?" depth="quick"}
:::
:::practice{id="nx-dbms-08-06-q02" view="row" title="How many are kept?" depth="quick"}
:::

## Lossless, preserving, BCNF: all three?

**Picture it:** three lamps hang over a design. The first burns if the join is exact, the second if every rule can be checked in one table, the third if all parts are in BCNF.

The table here lists the seats with class and fare. Cut it in three ways, and see which lamp goes out.

:::machine{#fig-lamps spec="dbms-08-lamps" depth="quick"}
:::

- **Through the class:** seats with a class, classes with a fare. Each rule has its table.
- **Both with the seat:** the join is exact, and the clerk's mistake goes in. This is the cut of the opening.
- **Through the amount:** two classes may cost the same one day, so the join is not safe.

:::note{#rule-lamps title="Rule: three separate questions" depth="quick"}
**Lossless:** close the shared columns. **Preserving:** walk with each arrow. **BCNF:** test each part with the arrows it sees. No answer follows from another.
:::

::::example{#ex-lamps level="medium" title="Answer all three" depth="quick"}
$R(A, B, C, D)$ with $AB \to C$, $C \to D$ is cut into $ABC$ and $CD$. Which lamps burn?


:::step{why="Shared: $C$, and $C^+ = CD$."}
lossless
:::

:::step{why="Both arrows lie inside a part."}
preserving
:::

:::step{why="$ABC$ has the key $AB$, $CD$ the key $C$."}
BCNF
:::

:::answer
**All three.**
:::
::::

**Spot it:** options that join two of the words lossless, dependency preserving, BCNF, 3NF.

:::trick{#trick-cheap-first title="Take the cheapest question first" depth="quick"}
Order the three by effort: lossless (one closure), then BCNF of small parts, then preservation. Strike options after each answer.

- **Works when:** the options combine several of the properties.
- **Fails when:** you must **name** the lost arrows. Then the walk cannot be skipped.
- **Example:** $Y = PR$, $Z = QRS$: common $R \to P$, lossless. $Z$ has $S \to Q$ and $S$ is no key: not BCNF. One option is left.
:::

::::example{#ex-three-yes view="row" level="easy" title="Three times yes" adds="a clean cut along a chain" depth="quick"}
$R(A, B, C, D)$ with $A \to BC$, $C \to D$, parts $ABC$ and $CD$. Which properties hold?


:::step{why="$C$ is shared and is the key of $CD$."}
lossless
:::

:::step{why="Each arrow lies in a part, and each left side is a key there."}
preserving, BCNF
:::

:::answer
**All three.**
:::
::::

::::example{#ex-lossy-kept view="row" level="medium" title="All rules kept, and useless" adds="preserving does not mean lossless" depth="quick"}
$R(A, B, C, D)$ with $A \to B$, $C \to D$, parts $AB$ and $CD$. Which properties hold?


:::step{why="Nothing is shared."}
lossy
:::

:::step{why="Both arrows lie inside, and two columns are always BCNF."}
preserving, BCNF
:::

:::answer
**Two of three.** The link between $A$ and $C$ is gone for good.
:::

:::machine{#fig-x-lossy-kept spec="dbms-08-ex-lossy-kept" depth="quick"}
:::
::::

::::example{#ex-not-bcnf view="row" level="gate" title="Good, but not BCNF" adds="the price of keeping every rule" depth="quick"}
$R(A, B, C, D)$ with $AB \to C$, $C \to B$, $A \to D$, parts $ABC$ and $AD$. Which properties hold?


:::step{why="$A$ is shared, $A^+ = AD$."}
lossless
:::

:::step{why="All three arrows lie inside."}
preserving
:::

:::step{why="In $ABC$ the arrow $C \to B$ starts from no key. $B$ is prime."}
3NF only
:::

:::answer
**Lossless and preserving, in 3NF.**
:::

:::machine{#fig-x-not-bcnf spec="dbms-08-ex-not-bcnf" depth="quick"}
:::
::::

:::pyq{id="cse-2025-1-cs-37" view="row" title="One key, two halves" tests="trick-cheap-first" depth="quick"}
:::
:::pyq{id="cse-2019-cs-32" view="row" title="Two statements about a cut" tests="trick-cheap-first" depth="quick"}
:::
:::pyq{id="cse-2002-b-64-c" view="row" title="How high does this split reach?" tests="rule-lamps" depth="quick"}
:::
:::practice{id="nx-dbms-08-06-q03" view="row" title="Judge a split" depth="quick"}
:::
:::practice{id="nx-dbms-08-06-q04" view="row" title="Move one column" depth="quick"}
:::
:::practice{id="nx-dbms-08-06-q05" view="row" title="Which parts are in BCNF?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A part keeps the arrows that hold inside it, also the implied ones.
- Preserving: all parts together still force every old arrow.
- Inside one part: kept. Otherwise walk with the left side through the parts until nothing is new.
- Kept does **not** need one part that holds all letters.
- Lossless, preserving and BCNF are three separate questions. Ask the cheapest first.
:::

Next: two methods that find a good split for you.
