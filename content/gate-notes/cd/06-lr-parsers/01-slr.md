---
id: slr
subject: cd
chapter: lr-parsers
title: "SLR(1): reduce only on FOLLOW"
order: 1
prerequisites: [lr0-conflicts, first-follow]
pyq_topics: [cd/parsing]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table, count and conflict is worked out by _checks/cd/ch06_examples.py, ch06_tricks.py and ch06_practice.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, section 4.6."
updated: "2026-12-24"
---

The waiter of the last chapter had two orders at once: bring the bill, or bring the rice. The answer was sitting at the table. One look at the guest, and the doubt was gone.

LR(0) never looks at the next token before it reduces, and so it stumbles over harmless grammars. This chapter teaches it to look. SLR(1) is the first and simplest way, and it uses a list you can already make: FOLLOW.

:::why{#why-slr}
- **The problem:** a state holds a finished rule and one that wants to go on. LR(0) reports a conflict and gives up, even for a plain sum such as `n + n`.
- **The obvious way:** rewrite the grammar until no state has such a pair.
- **Where it hurts:** nearly every real grammar has these pairs, in every list and every expression. You would bend all of it.
- **The idea:** before you reduce to A, ask whether the next token could stand after an A at all. If it could not, reducing must be wrong.
:::

:::viz{#story-look-viz spec="cd-story-look" mode="animate"}
:::

:::terms{#terms-slr}
- **Finished item:** a rule with the dot at its end, `A → α •`. Its right side lies complete on the stack.
- **Lookahead:** the next token, which the parser sees but has not taken yet.
- **FOLLOW(A):** all tokens that can stand right after A somewhere in the grammar.
- **ACTION and GOTO:** the two halves of the table: what to do on a token, and where to go after a reduction.
- **SLR(1):** simple LR with 1 token of lookahead.
:::

## Settle one conflict by hand

The rules are `E → T + E`, `E → T` and `T → n`. The input is `n + n`, and T lies on the stack. The state holds `E → T •` and `E → T • + E`. The next token is `+`.

1. **Suppose you reduce.** Then E lies on the stack, and `+` comes next. So somewhere an E would have to be followed by `+`.
2. **Can that be?** Look for E on the right sides. It stands only at the end of `E → T + E`. After it comes whatever follows the whole sum, and that is the end of the input.
3. **So FOLLOW(E) holds only `$`.** A `+` never comes after an E. Reducing here would lead nowhere.
4. **Shift is right.** And at the end of the input, when `$` comes, the finished item gets its turn.

One small list settled it, and nothing had to be rewritten. The states stay the same too. SLR(1) only strikes out reductions that make no sense.

:::world{#world-slr}
- **Frank DeRemer:** described this method around 1970, because the full LR tables were too big for the computers of that time.
- **A shop assistant:** “Anything else?” Only when no further wish can come is the bill written.
- **Reading aloud:** you lower your voice at the end of a sentence only after your eye has seen the full stop.
:::

## Look before you reduce

The parser has read one `T`. Should it reduce by `E → T`, or shift `+` and go on? LR(0) wants both.

:::machine{#fig-look spec="cd-06-look" depth="quick"}
:::

After an `E`, only the end of the input can come. So a `+` can never mean “reduce”. That is the whole method:
**reduce by A → α only when the next token is in FOLLOW(A).**

:::definition{#slr-def term="SLR(1): simple LR" depth="quick"}
Take the LR(0) states. Keep every shift, every goto and the accept. Put “reduce by A → α” in the row of a state that
holds `A → α •`, but only under the tokens of FOLLOW(A).

If no cell holds two actions, the grammar is **SLR(1)**.
:::

:::trap{#trap-guess title="FOLLOW is a guess" depth="quick"}
FOLLOW(A) is collected from the whole grammar, not from this state. It may hold a token that cannot come here. So an
SLR(1) conflict does not prove that the grammar is bad.
:::

## Build the SLR(1) table

**Picture it:** you get a list of 40 invitations and a pencil. You add nobody. You only strike out those who cannot come. The SLR(1) table is the LR(0) table after this striking.

**Spot it:** “the entry in state 3 under `+`”, “how many reduce entries”, or a table with gaps to fill.

Start from the LR(0) table. Nothing is added. For each finished item, wipe its reduce from every column outside
FOLLOW.

:::machine{#fig-fewer spec="cd-06-fewer" depth="quick"}
:::

**Rule:** one finished item `A → α •` in one state gives exactly $\lvert \text{FOLLOW}(A) \rvert$ reduce entries.

::::example{#ex-entries level="medium" title="Count without drawing" depth="quick"}
How many reduce entries has the SLR(1) table of `S → (S) | a`? How many had LR(0)?

:::step{why="FOLLOW(S) decides the columns for both rules."}
An `S` ends the input or stands before a bracket: FOLLOW(S) = `{), $}`.
:::

:::step{why="Each of the two finished items lives in one state only."}
`S → a •` and `S → (S) •` give 2 entries each: $2 + 2 = 4$.
:::

:::answer
**4** reduce entries. LR(0) filled all four columns `(`, `)`, `a`, `$` in both rows: 8.
:::
::::

:::trick{#trick-two-cells title="Two cells, not the table" depth="quick"}
For one entry, start in state 0 and take goto on each symbol of the stack. Look only at the state you reach.

- **Works when:** the question gives the stack, or the items of the state.
- **Fails when:** it asks for the number of states or conflicts. Then you need every state.
- **Example:** in `S → (S) | a` with `(S` on the stack the state is `S → (S•)`. Under `$` the cell is empty.
:::

:::trick{#trick-count-follow title="Add up the FOLLOW sets" depth="quick"}
Number of reduce entries: for each rule, the size of FOLLOW of its left side times the number of states that hold it finished. Add them.

- **Works when:** you know how many states hold each finished item. Usually it is one.
- **Fails when:** a right side is finished in two states. In `S → Aa | bAc | dc | bda`, `A → d` ends in two, so it counts twice.
- **Example:** `S → (S) | a`: $2 + 2 = 4$.
:::

::::example{#ex-row view="row" level="easy" title="A table of four states" adds="under $ a row can hold accept, and it is not a reduce" depth="quick"}
Fill the SLR(1) table of `S → Sa | b`. What stands in state 1, the state after one `S`?

:::step{why="These are the only items that goto on S brings from state 0."}
State 1 holds `S' → S •` and `S → S • a`.
:::

:::step{why="Accept needs the end of the input, and the other item waits for an a."}
Under `$`: accept. Under `a`: shift. Under `b`: empty.
:::

:::answer
**accept** under `$` and **shift** under `a`. The two never meet, so there is no conflict.
:::

:::machine{#fig-row spec="cd-06-ex-row" depth="quick"}
:::
::::

::::example{#ex-eps view="row" level="medium" title="A rule that is finished at the start" adds="A → ε is a finished item in every state where A is wanted" depth="quick"}
In the table of `S → aSb | ε`, where does “reduce by S → ε” stand?

:::step{why="Its right side is empty, so the dot is at the end at once."}
Every state that wants an `S` holds `S → •`. These are state 0 and the state after `a`.
:::

:::step{why="FOLLOW(S) holds the b that stands behind S, and the end of the input."}
In both rows it stands under `b` and `$`.
:::

:::answer
In **2 states, 4 cells**. Under `a` both states shift, so nothing clashes.
:::

:::machine{#fig-eps spec="cd-06-ex-eps" depth="quick"}
:::
::::

::::example{#ex-count-r view="row" level="gate" title="How many entries does the look save?" adds="the difference from LR(0) counts the columns outside FOLLOW" depth="quick"}
For `E → E + T | T, T → id`, how many reduce entries does SLR(1) have fewer than LR(0)?

:::step{why="Every rule is finished in exactly one state."}
There are three finished items besides the accept.
:::

:::step{why="LR(0) uses every token column, SLR(1) only FOLLOW."}
LR(0): 3 columns each, `+`, `id`, `$`. SLR(1): FOLLOW(E) = FOLLOW(T) = `{+, $}`, so 2 each.
:::

:::answer
$9 - 6 = 3$ fewer. All three stood under `id`.
:::

:::machine{#fig-count-r spec="cd-06-ex-count-r" depth="quick"}
:::
::::

:::practice{id="nx-cd-06-01-q01" view="row" title="Count the reduce entries" depth="quick"}
:::
:::practice{id="nx-cd-06-01-q02" view="row" title="What changes from LR(0)?" depth="quick"}
:::

## SLR(1) or not?

**Picture it:** two neighbours share a wall. Trouble needs both of them, and they must want the same spot. So look only at states where a finished item has a neighbour, and compare the tokens they want.

**Spot it:** a small grammar and “is it SLR(1)?”, or a set of items and “which conflict?”

Only a state with a finished item **and** something else can fail. Open just those states and ask each item: on which
tokens do you act?

:::machine{#fig-state spec="cd-06-state" depth="quick"}
:::

**Rule:** a state is bad when a token after a dot is in FOLLOW of a finished item, or when two finished items share a
token in their FOLLOW sets.

::::example{#ex-two-eps level="gate" title="Two empty rules at the start" depth="quick"}
Is `S → AaAb | BbBa`, `A → ε`, `B → ε` SLR(1)?

:::step{why="State 0 wants an A or a B, and both are empty."}
State 0 holds two finished items: `A → •` and `B → •`.
:::

:::step{why="An A stands before a and before b. So does a B."}
FOLLOW(A) = FOLLOW(B) = `{a, b}`.
:::

:::answer
**Not SLR(1)**: a reduce-reduce conflict on `a` and on `b`. The grammar is LL(1) all the same.
:::
::::

:::trick{#trick-suffix title="Find the doubtful pairs in the rules" depth="quick"}
Two items share a state only if the part before one dot is an **ending** of the part before the other. So compare each right side with the beginnings of the others.

- **Works when:** you want a short list of pairs.
- **Fails when:** you stop there. In `S → aAb | cBb, A → d, B → d` the last two fit, but no state holds both.
- **Example:** `E → T` and `E → T + E`: open the state after `T`.
:::

::::example{#ex-times view="row" level="easy" title="Is * in FOLLOW(E)?" adds="a doubtful state is settled when the shift token is outside FOLLOW" depth="quick"}
`E → E + T | T`, `T → T * id | id`. After one `T` the state holds `E → T •` and `T → T • * id`. Conflict?

:::step{why="Only +, and the end of the input, stand after an E in the rules."}
FOLLOW(E) = `{+, $}`. The shift wants `*`.
:::

:::answer
**No conflict.** `*` means shift, `+` and `$` mean reduce. This is how the grammar puts `*` before `+`.
:::

:::machine{#fig-times spec="cd-06-ex-times" depth="quick"}
:::
::::

::::example{#ex-two view="row" level="medium" title="Two finished items, no conflict" adds="reduce-reduce is allowed to look dangerous: disjoint FOLLOW sets save it" depth="quick"}
`S → aAb | aBc`, `A → d`, `B → d`. After `ad` both `A → d •` and `B → d •` are finished. Is it SLR(1)?

:::step{why="LR(0) puts both reduces in every column, SLR(1) only under FOLLOW."}
FOLLOW(A) = `{b}` and FOLLOW(B) = `{c}`.
:::

:::answer
**SLR(1)**, though not LR(0). The next token says which variable the `d` was.
:::

:::machine{#fig-two spec="cd-06-ex-two" depth="quick"}
:::
::::

::::example{#ex-far view="row" level="gate" title="One more rule breaks it" adds="a rule used elsewhere can widen FOLLOW and break this state" depth="quick"}
`S → Aa | Bb`, `A → d`, `B → d` is SLR(1). Add the choice `S → cAb`. Still SLR(1)?

:::step{why="The new rule puts a b after A."}
FOLLOW(A) grows from `{a}` to `{a, b}`. FOLLOW(B) is `{b}`.
:::

:::step{why="That state never sees the c, but FOLLOW does not know it."}
The state after a first `d` still holds `A → d •` and `B → d •`. Both now act on `b`.
:::

:::answer
**Not SLR(1).** The clash is false: after a first `d`, a `b` can only follow `B`. The next lesson uses this.
:::

:::machine{#fig-far spec="cd-06-ex-far" depth="quick"}
:::
::::

::::example{#ex-else view="row" level="gate" title="The dangling else" adds="some clashes are real, and no wider look at FOLLOW is to blame" depth="quick"}
`S → iSeS | iS | a`, with `i` for “if … then” and `e` for “else”. Is it SLR(1)?

:::step{why="The first S of iSeS stands before an e."}
FOLLOW(S) = `{e, $}`.
:::

:::step{why="Both items begin with iS."}
After `iS` one item wants to shift `e`, the other is finished and reduces on `e`.
:::

:::answer
**Not SLR(1).** The grammar is ambiguous, so every method fails on it.
:::

:::machine{#fig-else spec="cd-06-ex-else" depth="quick"}
:::
::::

:::practice{id="nx-cd-06-01-q03" view="row" title="One id, two meanings" depth="quick"}
:::
:::practice{id="nx-cd-06-01-q04" view="row" title="Which of these are SLR(1)?" depth="quick"}
:::
:::practice{id="nx-cd-06-01-q05" view="row" title="Cells with two actions" depth="quick"}
:::

## Now fill one cell

The rules are `S → L = R | R`, `L → * R | id`, `R → L`.

:::machine{#try-cell spec="cd-06-try-cell" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- SLR(1) = LR(0) states + FOLLOW. Shifts, gotos and the number of states stay.
- `A → α •` gives one reduce for each token of FOLLOW(A).
- `A → ε` is finished wherever A is wanted.
- Shift-reduce: a token after a dot is in FOLLOW of a finished item of the same state.
- Reduce-reduce: two finished items of one state share a token in FOLLOW.
- FOLLOW is collected from the whole grammar, so an SLR(1) conflict may be false.
:::

Next: [lookaheads that belong to the state](lesson:clr-lalr).
