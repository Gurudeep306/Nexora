---
id: highest-form
subject: dbms
chapter: normal-forms
title: The highest normal form of a table
order: 4
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures, worked out from the definitions by _checks/dbms/ch08_lessons.py, ch08_tricks.py and ch08_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch08_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-25"
---

The exam rarely asks “is it in 3NF?”. It asks “what is the **highest** normal form?”. Four tests, five arrows, two minutes. If you test every form for every arrow, you work twenty times. Can one look
at each arrow be enough?

:::why{#why}
- **The problem:** One answer is wanted, and 1NF, 2NF, 3NF and BCNF each have a test of their own.
- **The obvious way:** Test 2NF for all arrows, then 3NF for all arrows, then BCNF.
- **Where it hurts:** You judge the same arrow three times, and one slip on the way decides the answer.
- **The idea:** Turn it round. Ask each arrow **how high it lets the table climb**. The weakest one decides.
:::

:::terms{#terms}
- **Highest normal form:** The strictest form that the table still satisfies.
- **Non-trivial:** The right side is not already inside the left side.
- **Rung:** Our word for the highest form that one single arrow allows.
- **Database in 3NF:** Every one of its tables is in 3NF. The weakest table decides.
:::

## Each arrow has its own height

A ladder with four rungs. Every arrow climbs until something stops it.

:::machine{#fig-ladder spec="dbms-08-ladder" depth="quick"}
:::

- Left side a superkey: up to **BCNF**.
- No superkey, but the right side is prime: it stops at **3NF**.
- Right side non-prime, left side **not** a proper part of a key: it stops at **2NF**.
- Right side non-prime, left side a proper part of a key: it stops at **1NF**.

## Why the lowest rung is the answer

1. **Take the average, or the most common rung?** *Fails:* one bad arrow makes copies, however good the others are.
2. **Take the first arrow that you test?** *Fails:* the next one may be worse.
3. **Take the lowest rung.** A form asks something of **all** arrows. So the table is in a form exactly when every arrow reaches it.

:::machine{#fig-rungs spec="dbms-08-rungs" depth="quick"}
:::

:::proof{#given-enough of="the shortcut: test only the given arrows" depth="deep"}
**BCNF:** Let an implied arrow $X \to a$ be non-trivial, and let all given left sides be superkeys. The closure of $X$ can grow only if a given arrow fires. Its left side is inside $X$, so $X$ is a superkey too.

**3NF:** If every given arrow passes one of the gates, follow $X^+$ step by step. Either a superkey fires, and $X$ is a superkey, or only prime attributes come in. So $a$ is prime, or $X$ is a superkey.

**2NF:** A part of a key may reach a non-prime attribute through several arrows. So for 2NF take the **closure** of each part. The ladder in our figures does this for you.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A group climbs a mountain on one rope. The strong ones could reach the top, but the group is only as high as its slowest member. To find the height of the group, look for the slowest one.
:::

:::world{#world}
- **A design review:** One arrow per line, its rung beside it. The list of the lowest ones is the list of repairs.
- **Old tables:** Most troubled tables hang on 1NF or 2NF because of one or two arrows. Few are bad everywhere.
- **Interviews:** “What normal form is this table in?” is a standard question. The interviewer wants to hear the keys first.
:::

## Name the highest form

**Picture it:** you write the keys on top of the page and draw four lines below. Then you take one arrow after another and drop it on its line. At the end you read only the lowest line that is
not empty.

:::machine{#fig-which spec="dbms-08-which" depth="quick"}
:::

Try your own table as well. Every step is worked out for it.

:::machine{#fig-ladder-lab spec="dbms-08-ladder-lab" depth="quick"}
:::

**Task:** write a list on $A, B, C$ that reaches 3NF and not BCNF. Then change one arrow so that it falls to 2NF.

:::note{#rule-lowest title="Rule: the weakest arrow decides" depth="quick"}
Find **all** candidate keys. Give each non-trivial arrow its rung. The highest form of the table is the **lowest** rung that you used.
:::

::::example{#ex-highest level="medium" title="One pass" depth="quick"}
$R(A, B, C, D, E)$ with $AB \to C$, $C \to D$, $D \to B$, $D \to E$. The highest form?


:::step{why="$A$ is the core. $B$, $C$ and $D$ each complete it."}
Keys: $AB$, $AC$, $AD$
:::

:::step{why="$AB \to C$ starts from a key. $C \to D$ and $D \to B$ end in prime letters."}
BCNF, 3NF, 3NF
:::

:::step{why="$D \to E$: $E$ is non-prime, and $D$ is a proper part of the key $AD$."}
1NF
:::

:::answer
**1NF.** With only the key $AB$ in mind you would have said 2NF.
:::
::::

**Spot it:** “the highest normal form of R is”, or options that list 1NF, 2NF, 3NF, BCNF.

:::trick{#trick-worst-first title="Begin with the worst suspects" depth="quick"}
Look first at arrows that end in **no** key. If the left side is a proper part of a key, the answer is 1NF. Stop.

- **Works when:** you have all candidate keys.
- **Fails when:** a key is missing. Then a partial arrow looks like a transitive one, and you answer 2NF.
- **Example:** keys $AD, BD, DE, DF$, arrow $F \to G$: $F$ is a part of $DF$, $G$ is non-prime. 1NF.
:::

::::example{#ex-one-bad view="row" level="easy" title="Three good arrows, one bad" adds="the bad one decides" depth="quick"}
$R(A, B, C, D, E)$ with $A \to BCDE$, $BC \to ADE$, $D \to E$. The highest form?


:::step{why="$A$ and $BC$ are keys."}
two arrows at BCNF
:::

:::step{why="$D$ is in no key, and $E$ is non-prime."}
$D \to E$ stops at 2NF
:::

:::answer
**2NF.**
:::

:::machine{#fig-x-one-bad spec="dbms-08-ex-one-bad" depth="quick"}
:::
::::

::::example{#ex-all-three view="row" level="medium" title="Three rungs at once" adds="only the lowest one counts" depth="quick"}
$R(A, B, C, D, E)$ with $AB \to CDE$, $D \to A$, $C \to E$. The highest form?


:::step{why="$D$ can replace $A$."}
Keys: $AB$ and $BD$
:::

:::step{why="$D \to A$ ends in a prime letter."}
3NF
:::

:::step{why="$C \to E$: $E$ is non-prime, $C$ is in no key."}
2NF
:::

:::answer
**2NF.**
:::

:::machine{#fig-x-all-three spec="dbms-08-ex-all-three" depth="quick"}
:::
::::

::::example{#ex-hidden-key view="row" level="gate" title="The second key changes the answer" adds="a forgotten key gives the wrong rung" depth="quick"}
$R(A, B, C, D)$ with $AB \to CD$ and $C \to B$, $C \to D$. The highest form?


:::step{why="$C$ gives $B$, so it can replace it."}
Keys: $AB$ and $AC$
:::

:::step{why="$C \to D$: $D$ is non-prime, and $C$ is a proper part of the key $AC$."}
1NF
:::

:::answer
**1NF.** Whoever finds only $AB$ calls it transitive and answers 2NF.
:::
::::

:::pyq{id="cse-2013-cs-55" view="row" title="Four keys, eight attributes" tests="trick-worst-first" depth="quick"}
:::
:::pyq{id="cse-2008-cs-69" view="row" title="Book and Collection" tests="rule-lowest" depth="quick"}
:::
:::pyq{id="cse-2004-cs-50" view="row" title="Names and roll numbers" tests="rule-lowest" depth="quick"}
:::
:::practice{id="nx-dbms-08-04-q01" view="row" title="Give the rung" depth="quick"}
:::
:::practice{id="nx-dbms-08-04-q02" view="row" title="How many tables are in BCNF?" depth="quick"}
:::

## What changed after the split?

**Picture it:** two columns on one sheet: the old table on the left, the new tables on the right. All climb the same ladder. The question is only **which rung the new design reaches that the
old one did not**.

:::machine{#fig-compare spec="dbms-08-compare" depth="quick"}
:::

:::note{#rule-weakest-new title="Rule: the weakest form that is new" depth="quick"}
Find the highest form of the old design and of the new one. The **weakest** form that only the new one satisfies is the rung **directly above** the old one.
:::

::::example{#ex-weakest level="medium" title="One rung higher" depth="quick"}
Old: $R(A, B, C, D)$ with $AB \to C$ and $C \to D$. New: $ABC$ and $CD$. Which is the weakest form that only the new design has?


:::step{why="Old: $C \to D$ stops at 2NF."}
old: 2NF
:::

:::step{why="New: all left sides are keys."}
new: BCNF
:::

:::step{why="Everything up to 2NF was there before."}
the next rung
:::

:::answer
**3NF**, although the new design even reaches BCNF.
:::
::::

**Spot it:** “the weakest normal form that the new database satisfies, but the old one does not”.

:::trick{#trick-above-old title="Only the old design needs a full test" depth="quick"}
The answer is the rung above the old form. For the new tables you check only that they reach it.

- **Works when:** the question asks for the **weakest** form that is new.
- **Fails when:** it asks for the **highest** form of the new design.
- **Example:** old 1NF: the answer is 2NF, even if all new tables are in BCNF.
:::

::::example{#ex-better view="row" level="easy" title="The chain is cut" adds="each part is tested by itself" depth="quick"}
$A \to B$, $B \to C$ on $ABC$ is split into $AB$ and $BC$. From which form to which?


:::step{why="Old: $B \to C$ stops at 2NF."}
2NF
:::

:::step{why="Two attributes in each part."}
BCNF
:::

:::answer
From **2NF to BCNF**.
:::

:::machine{#fig-x-better spec="dbms-08-ex-better" depth="quick"}
:::
::::

::::example{#ex-no-gain view="row" level="medium" title="A useless cut" adds="the bad arrow moved along" depth="quick"}
$AB \to C$, $B \to D$ on $ABCD$ is split into $ABC$ and $ABD$. Has the form improved?


:::step{why="In $ABD$ the key is $AB$, and $B \to D$ is still partial."}
1NF
:::

:::step{why="The weakest table decides."}
1NF as before
:::

:::answer
**No.** $BD$ must stand alone, without $A$.
:::

:::machine{#fig-x-no-gain spec="dbms-08-ex-no-gain" depth="quick"}
:::
::::

::::example{#ex-weakest-two view="row" level="gate" title="From 3NF upwards" adds="the rung above 3NF" depth="quick"}
Old: $R(A, B, C)$ with $AB \to C$, $C \to B$. New: $BC$ and $AC$. Name the weakest form that is new.


:::step{why="Old: $C \to B$ ends in a prime letter."}
3NF
:::

:::step{why="New: two attributes each."}
BCNF
:::

:::answer
**BCNF.** The price is the arrow $AB \to C$, which no part can check now.
:::
::::

:::pyq{id="cse-2016-1-cs-23" view="row" title="The journal is redesigned" tests="trick-above-old" depth="quick"}
:::
:::practice{id="nx-dbms-08-04-q03" view="row" title="The weakest form that is new" depth="quick"}
:::
:::practice{id="nx-dbms-08-04-q04" view="row" title="Which split helps?" depth="quick"}
:::

## True or false about normal forms

**Picture it:** four rings, one inside the other: 1NF outside, then 2NF, 3NF, and BCNF in the middle. A claim about all tables says that a ring lies inside another. To refute it, put **one
table** into the wrong place.

:::machine{#fig-rings spec="dbms-08-rings" depth="quick"}
:::

:::note{#rule-nested title="Rule: stricter means inside" depth="quick"}
$$\text{BCNF} \subset \text{3NF} \subset \text{2NF} \subset \text{1NF}$$

From a stricter form you may conclude the weaker one, never the other way round. In each ring there is a table that is not in the next one.
:::

::::example{#ex-claim level="medium" title="Test a claim" depth="quick"}
“If every non-prime attribute depends fully on every key, the table is in 3NF.” True?


:::step{why="Full dependence on every key means that no part of a key gives it."}
That is 2NF.
:::

:::step{why="Does a table in 2NF exist that is not in 3NF?"}
$A \to B$, $B \to C$
:::

:::step{why="$B$ and $C$ depend fully on the key $A$."}
The condition holds, and 3NF fails.
:::

:::answer
**False.** The sentence defines 2NF.
:::
::::

**Spot it:** “every relation in … is also in …”, “which statement is false?”

:::trick{#trick-four-tables title="Four small tables refute almost everything" depth="quick"}
Keep one table for each ring: $AB \to C, B \to D$ (1NF), $A \to B, B \to C$ (2NF), $AB \to C, C \to B$ (3NF), $A \to BC$ (BCNF). Try a claim on them.

- **Works when:** the claim says something about **all** tables, and you want to break it.
- **Fails when:** all four agree with the claim. That is a hint, not a proof.
- **Example:** “3NF implies BCNF”: the third table breaks it.
:::

::::example{#ex-nesting view="row" level="easy" title="From strict to loose" adds="conclusions go one way" depth="quick"}
A table is in 3NF. What can you say about 2NF and BCNF?


:::step{why="3NF lies inside 2NF."}
2NF: yes
:::

:::step{why="BCNF lies inside 3NF."}
BCNF: open
:::

:::answer
**2NF surely, BCNF perhaps.**
:::
::::

::::example{#ex-all-prime view="row" level="medium" title="Only prime attributes" adds="all prime gives 3NF, not BCNF" depth="quick"}
“If all attributes are prime, the table is in BCNF.” True?


:::step{why="The second gate is open for all, so 3NF holds."}
at least 3NF
:::

:::step{why="$AB \to C$, $C \to A$ has only prime attributes, and $C$ is no superkey."}
BCNF fails
:::

:::answer
**False.** 3NF is certain, BCNF is not.
:::

:::machine{#fig-x-all-prime spec="dbms-08-ex-all-prime" depth="quick"}
:::
::::

::::example{#ex-single-keys view="row" level="gate" title="Every key is a single attribute" adds="3NF and BCNF meet when all keys are single" depth="quick"}
All candidate keys of a table have one attribute. It is in 3NF. Is it surely in BCNF?


:::step{why="An arrow that only the second gate lets through ends in a prime $a$."}
$a$ is a key by itself.
:::

:::step{why="Then its left side gives $a$, and with it everything."}
It is a superkey after all.
:::

:::answer
**Yes.** With single keys only, 3NF is BCNF.
:::

:::machine{#fig-x-single-keys spec="dbms-08-ex-single-key" depth="quick"}
:::
::::

:::pyq{id="cse-2014-1-cs-30" view="row" title="Two statements" tests="trick-four-tables" depth="quick"}
:::
:::pyq{id="cse-2012-cs-2" view="row" title="Which one is true?" tests="rule-nested" depth="quick"}
:::
:::pyq{id="cse-2007-cs-62" view="row" title="Which one is false?" tests="trick-four-tables" depth="quick"}
:::
:::practice{id="nx-dbms-08-04-q05" view="row" title="Which claim holds for all tables?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- First **all** candidate keys. A missing key gives the wrong rung.
- Superkey on the left: BCNF. Prime on the right: 3NF. Else 2NF, or 1NF if the left side is a proper part of a key.
- The lowest rung is the answer. Start with the worst suspects.
- A database is as good as its weakest table.
- Weakest form that is new: the rung above the old one.
- BCNF lies inside 3NF, 3NF inside 2NF. One table refutes a claim about all.
:::

Next: cutting a table so that it can be joined again.
