---
id: counting-superkeys
subject: dbms
chapter: functional-dependencies
title: Counting superkeys
order: 6
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 26
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures, worked out from the definitions by _checks/dbms/ch07_lessons.py, ch07_tricks.py and ch07_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch07_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-29"
---

A ticket has 5 fields, and the ticket number alone finds it. So does ticket number and day. So does ticket number, day and train. How many such combinations are there, and
why would you write down 16 of them when you can count them in one line?

:::why{#why}
- **The problem:** A question asks for the number of superkeys of a table with 5 attributes and 2 candidate keys.
- **The obvious way:** Write down all $2^5 = 32$ sets and tick the ones that hold a key.
- **Where it hurts:** One forgotten set costs the mark, and there is no option to compare with. With 8 attributes there are 256 sets.
- **The idea:** A superkey is a key plus **any** choice of the rest. Free choices multiply. What two keys share is counted twice, so take it away once.
:::

:::terms{#terms}
- **Superkey:** Any set of attributes that contains a candidate key. The key itself counts too.
- **Free attribute:** One that is not needed for the key. It may be in the set or not.
- **Superset of $K$:** A set that contains all of $K$.
- **Inclusion and exclusion:** Add the single counts, then subtract what was counted twice.
:::

## Every set that holds the key

A passenger has a number $P$, a name $N$ and a city $C$. The key is $P$. Three attributes make 8 sets. Watch how the superkeys grow out of it: each further attribute is either in or out.

:::machine{#fig-small spec="dbms-07-small" depth="quick"}
:::

- Start with one superkey, $P$.
- Each free attribute **doubles** the number: every old set, once without it and once with it.
- The other half of the grid lacks $P$. No size helps there: $NC$ is larger than $P$ and is no superkey. Two people called Ravi Kumar may live in one city.

## One set, counted twice

Now a table $R(A, B, C)$ in which both $A$ and $B$ are keys. Try to count.

1. **Add the two counts.** 4 sets hold $A$, and 4 hold $B$, so 8. *Fails:* that would be all 8 sets, and $C$ alone is no superkey.
2. **Look for the mistake.** $AB$ and $ABC$ hold both keys. Each was counted for $A$ and again for $B$.
3. **Take the double ones away once.** $4 + 4 - 2 = 6$.

:::machine{#fig-twice spec="dbms-07-twice" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A row of switches. The switches of the key are fixed to on. All others you may set as you like, and each setting is one superkey. With two keys you have two rows of settings, and some
settings stand in both rows.
:::

:::world{#world}
- **Unique in a database:** If `email` is unique, then `email, city` is unique too. Declaring the second one adds no rule, only work.
- **Indexes:** A search by a superkey finds at most one row, however many extra columns it names.
- **Privacy:** Birthday, postal code and gender together can find one person among many. Adding more columns only makes it easier.
:::

## One candidate key

**Picture it:** you order a menu. The main dish is fixed, and there are three side dishes. For each you say yes or no. That makes $2 \cdot 2 \cdot 2$ different menus, and one of them is the main dish alone.

The main dish is the key, and the side dishes are the attributes outside it.

:::machine{#fig-switches spec="dbms-07-switches" depth="quick"}
:::

:::note{#rule-one-key title="Rule: superkeys with one candidate key" depth="quick"}
$$2^{\,n - k}$$

$n$ attributes in the table, $k$ of them in the key. The other $n - k$ are free. A short key gives many superkeys. If the key is the whole table, there is just one.
:::

::::example{#ex-one-key-count level="medium" title="Find the key, then count" depth="quick"}
$R(P, Q, R, S, T)$ with $PT \to Q$, $Q \to R$, $R \to S$. How many superkeys?

:::step{why="Nothing gives $P$ or $T$."}
Core $PT$, and $(PT)^+ = PQRST$. The only key is $PT$.
:::

:::step{why="Three attributes are free: $Q$, $R$, $S$."}
$2^{5 - 2} = 2^3 = 8$
:::

:::step{why="Check by the number of extra attributes: none, one, two, three."}
$1 + 3 + 3 + 1 = 8$
:::

:::answer
**8**.
:::
::::

**Spot it:** “number of superkeys” with one key given, or “which is not a superkey”.

:::trick{#trick-contains title="Superkey or not: look for the key inside" depth="quick"}
When the key is given, compute no closure. Strike each set that lacks a letter of the key.

- **Works when:** the question gives **all** candidate keys.
- **Fails when:** only the primary key is named and dependencies are listed too. Another key may make the set a superkey.
- **Example:** key $VY$: $VWXZ$ has no $Y$, so it is none.
:::

:::trick{#trick-maximum title="“Maximum” means the shortest key" depth="quick"}
With one attribute as key, half of all sets are superkeys: $2^{n-1}$.

- **Works when:** the question fixes one key of one attribute.
- **Fails when:** the keys are not fixed. If every attribute is a key, all sets but the empty one are superkeys: $2^n - 1$.
- **Example:** $R(E, F, G, H)$ with key $E$: 8.
:::

::::example{#ex-whole-key view="row" level="easy" title="The key is everything" adds="no free attribute leaves one superkey" depth="quick"}
$R(A, B, C)$ has no dependency that says anything new. How many superkeys?

:::step{why="Nothing gives any attribute, so the key is $ABC$."}
$n - k = 0$
:::

:::answer
$2^0 =$ **1**.
:::

:::machine{#fig-x-whole-key spec="dbms-07-ex-whole-key" depth="quick"}
:::
::::

::::example{#ex-find-first view="row" level="medium" title="The switches of PT" adds="the grid shows every superkey by name" depth="quick"}
In the table with key $PT$ and free $Q$, $R$, $S$: how many superkeys have exactly four attributes?

:::step{why="$P$ and $T$ are fixed. Two of the three free ones are on."}
$PTQR$, $PTQS$, $PTRS$
:::

:::answer
**3** of the 8.
:::

:::machine{#fig-x-find-first spec="dbms-07-ex-find-first" depth="quick"}
:::
::::

::::example{#ex-proper view="row" level="gate" title="Superkeys that are no candidate keys" adds="one word in the question takes one away" depth="quick"}
$R$ has 6 attributes and the only candidate key $AB$. How many superkeys are **not** candidate keys?

:::step{why="Four attributes are free."}
$2^4 = 16$ superkeys
:::

:::step{why="One of them is the key itself."}
$16 - 1$
:::

:::answer
**15**.
:::
::::

:::pyq{id="cse-2016-1-cs-21" view="row" title="Which is NOT a superkey?" tests="trick-contains" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-21" view="row" title="The maximum number of superkeys" tests="trick-maximum" depth="quick"}
:::
:::practice{id="nx-dbms-07-06-q01" view="row" title="Seven attributes, one key" depth="quick"}
:::
:::practice{id="nx-dbms-07-06-q02" view="row" title="Work backwards" depth="quick"}
:::

## Several candidate keys

**Picture it:** two doors lead into a hall. You count the guests at each door and add. Some guests went through both doors, and you have counted them twice. The number of people in the hall is the sum **minus**
those guests.

The guests are the sets, and each door is a key.

:::machine{#fig-overlap spec="dbms-07-overlap" depth="quick"}
:::

:::note{#rule-two-keys title="Rule: superkeys with two candidate keys" depth="quick"}
$$2^{\,n - |K_1|} + 2^{\,n - |K_2|} - 2^{\,n - |K_1 \cup K_2|}$$

The last term counts the sets that hold **both** keys. Such a set contains the union. For three keys: add the singles, subtract the pairs, add the triple back.
:::

::::example{#ex-two-keys-count level="medium" title="A long key and a short one" depth="quick"}
$R(A, B, C, D)$ has exactly the candidate keys $AB$ and $C$. How many superkeys?

:::step{why="Two attributes are free beside $AB$, three beside $C$."}
$2^2 + 2^3 = 12$
:::

:::step{why="Both keys together are $ABC$. One attribute is free."}
$2^1 = 2$ were counted twice.
:::

:::step{why="Check: 8 sets hold $C$. Without $C$ only $AB$ and $ABD$ are left."}
$12 - 2 = 10$, and $8 + 2 = 10$
:::

:::answer
**10**.
:::
::::

**Spot it:** two or more candidate keys and a number to type. Or only dependencies: then find **all** keys first.

:::trick{#trick-common title="Take out what all keys share" depth="quick"}
If every key contains $A$, fix $A$ and forget it. Count on the smaller table, with $A$ struck from each key.

- **Works when:** the letter is in **all** keys.
- **Fails when:** one key lacks it: for the keys $AB$ and $C$ you may not fix $A$.
- **Example:** keys $AB$, $AC$ in $R(A, B, C, D)$: count for the keys $B$, $C$ in $R(B, C, D)$: $4 + 4 - 2 = 6$.
:::

:::trick{#trick-none title="Count the sets without any key" depth="quick"}
Often it is faster to count what is **no** superkey, and subtract from $2^n$.

- **Works when:** the keys are single letters. A set without a key then avoids all of them.
- **Fails when:** you use it on longer keys: a set without $AB$ may still hold $A$ or $B$ alone.
- **Example:** keys $A$ and $E$ of five attributes: 3 letters are left, so $32 - 2^3 = 24$.
:::

::::example{#ex-two-single view="row" level="easy" title="Two short keys" adds="single letters: subtract from all sets" depth="quick"}
$R(A, B, C, D, E)$ has the keys $A$ and $E$. How many superkeys?

:::step{why="Each key leaves four free attributes, both together leave three."}
$16 + 16 - 8$
:::

:::answer
**24**. The other way: $32 - 8 = 24$.
:::

:::machine{#fig-x-two-single spec="dbms-07-ex-two-single" depth="quick"}
:::
::::

::::example{#ex-keys-from-fds view="row" level="medium" title="Only dependencies are given" adds="a forgotten key makes the count too small" depth="quick"}
$R(A, B, C, D)$ with $AB \to C$, $C \to D$, $D \to A$. How many superkeys?

:::step{why="Nothing gives $B$. $A$, $C$ and $D$ run in a circle with it."}
Keys: $AB$, $BC$, $BD$
:::

:::step{why="$B$ is in every key. Fix it: the rest must hold $A$, $C$ or $D$."}
All $2^3$ choices but the empty one: $8 - 1$
:::

:::answer
**7**.
:::
::::

::::example{#ex-three-keys view="row" level="gate" title="Three keys" adds="pairs go out, the triple comes back" depth="quick"}
$R(A, B, C, D)$ has the keys $AB$, $BC$ and $CD$. How many superkeys?

:::step{why="Each key leaves two attributes free."}
$4 + 4 + 4 = 12$
:::

:::step{why="$AB, BC$ make $ABC$. $BC, CD$ make $BCD$. $AB, CD$ make $ABCD$."}
$12 - 2 - 2 - 1 = 7$
:::

:::step{why="$ABCD$ came in three times and went out three times."}
$7 + 1$
:::

:::answer
**8**.
:::

:::machine{#fig-x-three-keys spec="dbms-07-ex-three-keys" depth="quick"}
:::
::::

:::pyq{id="cse-2026-1-cs-55" view="row" title="Two keys that share a letter" tests="trick-common" depth="quick"}
:::
:::pyq{id="cse-2022-cs-21" view="row" title="Superkeys from three dependencies" tests="rule-one-key" depth="quick"}
:::
:::practice{id="nx-dbms-07-06-q03" view="row" title="Two keys of two" depth="quick"}
:::
:::practice{id="nx-dbms-07-06-q04" view="row" title="From dependencies to a number" depth="quick"}
:::
:::practice{id="nx-dbms-07-06-q05" view="row" title="Not a superkey" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A superkey is a candidate key with any choice of the other attributes.
- One key of $k$ attributes: $2^{n-k}$.
- Two keys: add both counts, subtract the sets that hold the union.
- Three keys: add singles, subtract pairs, add the triple.
- Dependencies given: find **all** candidate keys first.
- A letter in every key can be fixed and forgotten.
:::

Next: two lists of dependencies that look different and say the same.
