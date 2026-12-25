---
id: s-and-l-attributed
subject: cd
chapter: syntax-directed-translation
title: S-attributed and L-attributed
order: 3
prerequisites: [attributes, translation-order]
pyq_topics: [cd/sdt, cd/parsing]
est_minutes: 60
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every class, order and stack position is worked out twice: by the figure engine and by _checks/cd/_lib07.py."
  - "PYQs: src/gate/questions.json (cd/sdt); every key derived again in _checks/cd/ch07_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, chapter 5."
updated: "2026-12-24"
---

“Two teas, one coffee, all **without sugar**.” The waiter hears the drinks first and the sugar last, and has to go back over the list. Said the other way round, “without sugar, please: two teas, one coffee”, everything could be written down at once.

In `int a, b, c` the word int is said first, and every name after it needs it. So this time the news does not rise from the leaves.

It must travel **across** the tree and **down**. When can a parser do that while it reads, without going back?

:::why{#why-sl}
- **The problem:** some nodes need a value from far away. The name `c` must learn the type that stands at the start of the line.
- **The obvious way:** build the whole tree first, then run over it as often as needed until every note is filled.
- **Where it hurts:** it takes memory and several rounds, and with bad rules two notes may wait for each other forever.
- **The idea:** allow values to come down, but only from places the parser **has already passed**. Then one walk is enough, and nobody waits in a circle.
:::

:::viz{#story-chain-viz spec="cd-story-chain" mode="animate"}
:::

:::terms{#terms-sl}
- **Brothers:** the nodes that share one parent.
- **Synthesized:** a node gets the value from its children. It moves up.
- **Inherited:** a node gets the value from its parent or its brothers. It moves down or across.
- **Dependency:** b depends on a when b cannot be worked out before a.
- **S-attributed:** only values that move up.
- **L-attributed:** L stands for left. Every value comes from above or from what stands to the left.
:::

## Hand the word “int” down the line

The rules are `D → T L` and `L → L1 , id | id`. The input is `int a , b`. T knows the type, and each `id` needs it.

1. **T reads `int`** and writes the note `T.type = int`. This one comes from its own child, so it rises.
2. **At D** the two parts meet. T stands before L and is ready. So D's rule can hand it over: `L.type = T.type`.
3. **L passes it on** to the smaller list inside it: `L1.type = L.type`.
4. **Each L tells its name:** a is an int, b is an int. Both go into the symbol table.

Every step used something that was already known. Now turn the language round, as in Pascal: `a , b : int`.

When the parser meets a, the type has not been read. The note would have to come from a **later** brother. One walk from left to right cannot do it.

That is the whole difference between the two classes. Ask of every value: **was its source there before me?**

:::world{#world-sl}
- **CSS on web pages:** set the text colour on a box, and all text inside gets it. The style sheet standard calls this inheritance. The size of a box often comes from its content, the other way.
- **Go:** writes `var a, b int`, with the type last. Its compiler collects the names first and gives them the type afterwards.
- **Email threads:** a reply inherits the subject from the mail above it.
:::

## Values that come down

:::machine{#fig-down spec="cd-07-down-up" depth="quick"}
:::

The attribute d is **inherited**: a node gets it from its parent. The attribute m is **synthesized**: it comes from
the child. A tree walk sets d on the way in and m on the way out.

:::definition{#sl-def term="S-attributed and L-attributed" depth="quick"}
**S-attributed:** all attributes are synthesized. **L-attributed:** an inherited attribute of a child may use only the
inherited attributes of the parent and the attributes of the brothers written **before** it.
:::

Every S-attributed definition is also L-attributed: it has no inherited attribute that could break the rule.

## S-attributed, L-attributed, both or neither

**Picture it:** a queue of people who pass on news. If everyone hears only from people in front, the news moves through in one go. If somebody in the middle must first hear from the last person, everybody stops.

**Spot it:** short rules such as `A → P Q { P.i = A.i; Q.i = P.s }` and the words S-attributed or L-attributed.

Take one assignment at a time and ask who **gets** the value. The parent: synthesized, always allowed. A child:
inherited, so look where the value comes from.

:::machine{#fig-classes spec="cd-07-classes" depth="quick"}
:::

**Rule:** one inherited attribute and it is not S-attributed. One child that needs a later brother, the parent's
synthesized attribute or its own result, and it is not L-attributed.

::::example{#ex-judge level="medium" title="Judge three assignments" depth="quick"}
`A → B C D { C.i = B.s; B.i = A.i; A.s = D.s + C.i }`. Which class?

:::step{why="C gets a value, and B is written before C."}
`C.i = B.s` is inherited from an earlier brother: allowed in L.
:::

:::step{why="The order in which the rules are written does not matter."}
`B.i = A.i` comes from the parent's inherited attribute: allowed in L.
:::

:::step{why="The parent may use anything of its children."}
`A.s = D.s + C.i` is synthesized.
:::

:::answer
L-attributed, not S-attributed.
:::
::::

:::trick{#trick-left-of-equals title="Read the name before the equals sign" depth="quick"}
A **child** before `=`: not S-attributed. If its value comes from a child written **later**, not L-attributed either.

- **Works when:** you do this for each assignment. One bad one is enough.
- **Fails when:** a child reads the parent's **synthesized** attribute. `Q.i = A.s` has no later child in it and still breaks L.
- **Example:** `X → Y Z { Y.i = Z.s }`: neither. `X → Y Z { Z.i = Y.s }`: L only.
:::
:::trick{#trick-which-parser title="Which parser can evaluate it" depth="quick"}
S-attributed: any LR parser, at its reductions. L-attributed on an LL(1) grammar: top-down, and bottom-up too, with markers.

- **Works when:** the grammar itself suits that parser.
- **Fails when:** the grammar is only LR(1). A marker can add a conflict.
- **Example:** `L → L b`, `L → a` is LR(1). With a marker, `L → M L b`, it is not: M is needed once per b, before any b is seen.
:::

::::example{#ex-both view="row" level="easy" title="Both at once" adds="S-attributed is a special case of L-attributed" depth="quick"}
`E → E1 + T { E.val = E1.val + T.val }`, `E → T { E.val = T.val }`, `T → num { T.val = num.val }`. S-attributed, L-attributed, or both?

:::step{why="The name before each = is the parent."}
All attributes are synthesized: S-attributed.
:::

:::step{why="The L condition speaks only about inherited attributes, and there are none."}
Nothing breaks the L condition.
:::

:::answer
**Both**. “S but not L” does not exist, so an option that says it is wrong.
:::

:::machine{#mv-both spec="cd-07-ex-both" depth="quick"}
:::
::::

::::example{#ex-brothers view="row" level="medium" title="From one brother to the next" adds="a synthesized value becomes an inherited one" depth="quick"}
`A → B C { B.i = A.i + 1; C.i = B.s; A.s = C.s }`. Which class?

:::step{why="B gets from the parent's inherited attribute."}
Fine for L.
:::

:::step{why="B is finished before C starts."}
`C.i = B.s` is fine for L.
:::

:::answer
**L-attributed**, not S-attributed. The value walks through the whole subtree of B and then into C.
:::

:::machine{#mv-brothers spec="cd-07-ex-brothers" depth="quick"}
:::
::::

::::example{#ex-own-result view="row" level="gate" title="Neither, and still computable" adds="not L does not mean impossible" depth="quick"}
`A → B C { A.s = B.s; C.i = A.s }`. Which class? Can it be evaluated at all?

:::step{why="C is a child."}
Not S-attributed.
:::

:::step{why="A.s is synthesized, and the definition of L allows only inherited attributes of the parent."}
Not L-attributed.
:::

:::step{why="The dependency graph has no circle."}
Order: B.s, A.s, C.i. It works.
:::

:::answer
**Neither**, yet it can be evaluated. Writing `C.i = B.s` gives the same values and makes it L-attributed.
:::

:::machine{#mv-own-result spec="cd-07-ex-own-result" depth="quick"}
:::
::::

::::example{#ex-three view="row" level="gate" title="Three children, five rules" adds="one bad assignment among good ones" depth="quick"}
`A → X Y Z { X.i = A.i; Y.i = X.s; Z.i = X.s + Y.s; A.s = Z.s; Y.k = Z.s }`. Is it L-attributed? If not, which rule breaks it?

:::step{why="Each uses the parent's inherited attribute or an earlier brother."}
`X.i`, `Y.i`, `Z.i` are fine.
:::

:::step{why="Y is a child, and Z is written after Y."}
`Y.k = Z.s` needs a later brother.
:::

:::answer
Not L-attributed, only because of `Y.k = Z.s`. Without that rule it would be.
:::

:::machine{#mv-three spec="cd-07-ex-three" depth="quick"}
:::
::::

:::pyq{id="cse-2025-2-cs-12" view="row" title="Three rules, two classes" tests="fig-classes,trick-left-of-equals" depth="quick"}
:::
:::pyq{id="cse-2024-2-cs-19" view="row" title="Which statements are false?" tests="sl-def,trick-which-parser" depth="quick"}
:::
:::pyq{id="cse-2020-cs-33" view="row" title="Two rules with s and i" tests="fig-classes,trick-left-of-equals" depth="quick"}
:::
:::practice{id="nx-cd-07-03-q01" view="row" title="Name the class" depth="quick"}
:::
:::practice{id="nx-cd-07-03-q02" view="row" title="Which statements are true?" depth="quick"}
:::
:::practice{id="nx-cd-07-03-q03" view="row" title="Remove one assignment" depth="quick"}
:::

## Send the type through a declaration

**Picture it:** a teacher says “this table gets red pens” and gives the box to the first pupil, who hands it on. Nobody at the table has to know who said it. Each takes it from one neighbour and gives it to the next.

**Spot it:** `D → T L`, a list of names, and a call such as `addtype(id, …)` or `put(…)`.

Ask who **knows** the type first and who **needs** it. In C the type stands in front, so it can be handed down to the
names. Or the grammar can be changed so that the type rises and each name meets it on the way.

:::machine{#fig-declare spec="cd-07-declare" depth="quick"}
:::

**Rule:** handed down, the rule is `L.type = T.type` and then `L1.type = L.type`. Each arrow goes from the symbol that
already has the type.

::::example{#ex-type-last level="medium" title="The type comes last" depth="quick"}
Pascal writes `a, b : int`. With `D → L : T`, `L → L , id`, `L → id`, the obvious rule is `L.type = T.type`. Change the grammar so that the type only rises.

:::step{why="L is written before T, so L would need a later brother: not L-attributed."}
The names must stand **above** the type in the tree.
:::

:::step{why="Let each name be followed by the rest of the line."}
`D → id R`, `R → , id R1`, `R → : T`
:::

:::step{why="R returns the type, and each name is added when its rest is finished."}
`R → : T { R.type = T.type }`, `R → , id R1 { R.type = R1.type; add(id.name, R1.type) }`, `D → id R { add(id.name, R.type) }`
:::

:::answer
S-attributed: the type rises from the end of the line and meets b, then a.
:::
::::

:::trick{#trick-flow title="Who knows first?" depth="quick"}
Fill blanks by direction. The type starts at T. It can go only to a symbol of the **same rule** that has no type yet.

- **Works when:** each rule holds one symbol that already knows the type.
- **Fails when:** the type stands after the names. Then the names must wait, or the grammar must change.
- **Example:** `D → T L`: from T to L, so `L.type = T.type`.
:::
:::trick{#trick-list title="No way down? Carry the names up" depth="quick"}
If rules may stand only at the ends, let L return the **list** of names. The rule for D holds both and adds them all.

- **Works when:** some rule has the list and the type side by side.
- **Fails when:** a name must have its type while the list is still being read, as in `int a, b = a + 1`.
- **Example:** for `real x, y`, L.list = [x, y] and T.type = real meet at D.
:::

::::example{#ex-copies view="row" level="easy" title="How often is the type passed on?" adds="one copy for each name" depth="quick"}
`D → T L { L.type = T.type }`, `L → L1 , id { L1.type = L.type; … }`, `L → id { … }`. How many times is an inherited `type` set for `int x, y, z`?

:::step{why="One L for each name in the list."}
Three nodes L.
:::

:::step{why="Each L gets the type once: the top one from T, the others from their parent."}
$1 + 2 = 3$
:::

:::answer
**3**. For n names: n.
:::

:::machine{#mv-copies spec="cd-07-ex-copies" depth="quick"}
:::
::::

::::example{#ex-pascal view="row" level="medium" title="The table fills from the end" adds="the order of the entries changes" depth="quick"}
Use the rewritten grammar for `a, b : int`. In which order do the names enter the symbol table?

:::step{why="R → : T is complete first, it lies deepest."}
The type is known.
:::

:::step{why="Each name waits for the R behind it."}
b first, then a.
:::

:::answer
**b, a**. The entries are right, only their order is reversed.
:::

:::machine{#mv-pascal spec="cd-07-ex-pascal" depth="quick"}
:::
::::

::::example{#ex-names-up view="row" level="medium" title="The names wait for the type" adds="a list as an attribute" depth="quick"}
Keep `D → L : T`, `L → L , id`, `L → id`. Rules only at the ends. Fill the table for `a, b : int`.

:::step{why="L cannot know the type, but it can remember the names."}
`L → id`: L.list = a. `L → L , id`: L.list = a b.
:::

:::step{why="At D both children are finished."}
`D → L : T { add(L.list, T.type) }`
:::

:::answer
a and b are both added at the last reduction. The definition is S-attributed.
:::

:::machine{#mv-names-up spec="cd-07-ex-names-up" depth="quick"}
:::
::::

::::example{#ex-array view="row" level="gate" title="The size of an array type" adds="one value goes down and another comes back" depth="quick"}
`T → B C { C.b = B.w; T.w = C.w }`, `B → int { B.w = 4 }`, `C → [ num ] C1 { C1.b = C.b; C.w = num.val * C1.w }`, `C → ε { C.w = C.b }`. Find T.w for `int [2][3]`.

:::step{why="The base size is handed down to the last C."}
4 goes down to `C → ε`.
:::

:::step{why="Each bracket multiplies on the way back."}
$3 \cdot 4 = 12$, then $2 \cdot 12 = 24$
:::

:::answer
**24** bytes. The definition is L-attributed: b is inherited, w is synthesized.
:::

:::machine{#mv-array spec="cd-07-ex-array" depth="quick"}
:::
::::

:::pyq{id="cse-2026-1-cs-43" view="row" title="Two definitions for one declaration" tests="fig-declare,sl-def" depth="quick"}
:::
:::pyq{id="cse-2019-cs-36" view="row" title="Fill in D, T, L and L1" tests="fig-declare,trick-flow" depth="quick"}
:::
:::pyq{id="cse-1992-b-11-a" view="row" title="Rules only at the ends" tests="ex-names-up,trick-list" depth="quick"}
:::
:::practice{id="nx-cd-07-03-q04" view="row" title="Fill in the blanks" depth="quick"}
:::
:::practice{id="nx-cd-07-03-q05" view="row" title="The size of a table" depth="quick"}
:::

## Dependency graph

**Picture it:** getting dressed. Socks before shoes, shirt before jacket. Between socks and shirt there is no rule, so several orders are fine. But “shoes before socks before shoes” leaves you barefoot. A circle has no order.

**Spot it:** “which of these is a possible evaluation order”, or “how many orders”.

Every attribute in the tree is a dot. Draw an arrow from a value to each value that needs it. An order is possible
when every arrow points forward in it.

:::machine{#fig-depend spec="cd-07-depend" depth="quick"}
:::

**Rule:** no circle, at least one order. A circle, no order at all. With an L-attributed definition a circle cannot
occur, because each value uses only what the tree walk has passed already.

::::example{#ex-check-order level="medium" title="Test a given order" depth="quick"}
Arrows: a → b, a → c, b → d, c → d, d → e. Which are possible: `a b c d e`, `a c b d e`, `a b d c e`?

:::step{why="Take each arrow and see whether its start stands before its end."}
First and second: all five arrows point forward.
:::

:::step{why="d needs c."}
Third: c → d points back.
:::

:::answer
The first two, and there are no others: only b and c can change places.
:::
::::

:::trick{#trick-interleave title="Separate chains: choose the places" depth="quick"}
Two chains of m and n values with no arrow between them: choose the m places of the first chain, $\binom{m+n}{m}$ orders. Common steps before or after change nothing.

- **Works when:** each chain is one line.
- **Fails when:** an arrow joins the middles. Chains a, b and c, d have 6 orders. With the extra arrow a → d only 5 remain.
- **Example:** chains of 2 and 3 give $\binom{5}{2} = 10$.
:::

::::example{#ex-line view="row" level="easy" title="One chain" adds="a chain has exactly one order" depth="quick"}
a → b → c. How many orders?

:::step{why="b waits for a, and c waits for b."}
At every moment only one value is ready.
:::

:::answer
**1**.
:::

:::machine{#mv-line spec="cd-07-ex-line" depth="quick"}
:::
::::

::::example{#ex-two-chains view="row" level="medium" title="Two chains that meet" adds="the last value never has a choice" depth="quick"}
Arrows a → b, c → d, b → e, d → e. How many orders?

:::step{why="e needs both chains."}
e is last.
:::

:::step{why="Choose 2 of the 4 places for a and b, in that order."}
$\binom{4}{2} = 6$
:::

:::answer
**6**.
:::

:::machine{#mv-two-chains spec="cd-07-ex-two-chains" depth="quick"}
:::
::::

::::example{#ex-diamond view="row" level="gate" title="A diamond and a loner" adds="a value without arrows fits anywhere" depth="quick"}
Arrows a → b, a → c, b → d, c → d, and e has no arrow. How many orders?

:::step{why="Without e only b and c can change places."}
$2$ orders for a, b, c, d.
:::

:::step{why="e can stand before, between or after the four others."}
5 places for e.
:::

:::answer
$2 \cdot 5 = 10$.
:::

:::machine{#mv-diamond spec="cd-07-ex-diamond" depth="quick"}
:::
::::

::::example{#ex-circle view="row" level="gate" title="Two rules that wait for each other" adds="each rule looks harmless alone" depth="quick"}
`S → A { A.i = A.s + 1; S.s = A.s }`, `A → a { A.s = A.i + 1 }`. In which order is it evaluated?

:::step{why="The first rule needs A.s to make A.i."}
A.s → A.i
:::

:::step{why="The second rule needs A.i to make A.s."}
A.i → A.s
:::

:::answer
In no order: the graph has a circle. It is not L-attributed either, since A.i needs A itself.
:::

:::machine{#mv-circle spec="cd-07-ex-circle" depth="quick"}
:::
::::

:::practice{id="nx-cd-07-03-q06" view="row" title="Count the evaluation orders" depth="quick"}
:::

## Evaluate while parsing

**Picture it:** a pile of plates with a note on each. You work at the top. What you need from earlier lies just below, and you can still read it if you know how many plates cover it.

**Spot it:** “in the framework of bottom-up parsing”, “marker”, or `val[top - 2]`.

Each value lies beside its symbol. At a reduction the right side is on top. An inherited value is just
below: it came **earlier**.

:::machine{#fig-stack spec="cd-07-stack" depth="quick"}
:::

**Rule:** if the needed symbol stands just below the right side, its value is at `val[top - n]`, where n is the number
of symbols on the right side.

::::example{#ex-pointer level="medium" title="Write the actions with the stack" depth="quick"}
Rules: `D → T L`, `L → L , id`, `L → id`. Where is T.type when the two L rules are reduced?

:::step{why="The stack holds T L , id. The right side takes the 3 on top."}
`L → L , id`: `val[top - 3]`
:::

:::step{why="The stack holds T id. The right side takes 1."}
`L → id`: `val[top - 1]`
:::

:::answer
`add(val[top], val[top - 3])` and `add(val[top], val[top - 1])`. L needs no attribute.
:::
::::

:::trick{#trick-below title="Just below the right side" depth="quick"}
Count the symbols on the right side. The inherited value lies that many places below the top.

- **Works when:** the giver stands straight before the variable in every rule that uses it.
- **Fails when:** in some rule another symbol stands between. After `S → b A B C` the value of A is one place further down for C. A marker `M → ε` copies it near.
- **Example:** `L → L , id` on `T L , id`: 3 below the top.
:::

::::example{#ex-value-stack view="row" level="easy" title="Adding on the stack" adds="where the new value is written" depth="quick"}
`E → E + T { E.val = E1.val + T.val }`. Write it with `val[top]`, for a stack that holds E + T.

:::step{why="T is on top, + is below it, E below that."}
E1.val is `val[top - 2]`, T.val is `val[top]`.
:::

:::step{why="Three rows leave, one row comes."}
The result goes to the place of E1.
:::

:::answer
`val[top - 2] = val[top - 2] + val[top]; top = top - 2`
:::

:::machine{#mv-value-stack spec="cd-07-ex-value-stack" depth="quick"}
:::
::::

::::example{#ex-depth view="row" level="medium" title="Right recursion moves the type away" adds="the depth is not always the same" depth="quick"}
`D → T L`, `L → id : L`, `L → id`. For `int a : b : c`, how far below the top is T.type when the **first** reduction to L happens?

:::step{why="Right recursion: nothing can be reduced before c is read."}
Stack: `T id : id : id`
:::

:::step{why="Five symbols stand above T."}
T is at `val[top - 5]`.
:::

:::answer
**5**, and for n names $2n - 1$. The depth depends on the input, so no fixed `val[top - k]` works for `L → id`.
:::

:::machine{#mv-depth spec="cd-07-ex-depth" depth="quick"}
:::
::::

::::example{#ex-marker view="row" level="gate" title="A marker brings the value near" adds="what the marker copies, and from where" depth="quick"}
`S → a A C { C.i = A.s }` and `S → b A B C { C.i = A.s }`. In `C → c`, the value is read from `val[top - 1]`. Which rule breaks this, and what repairs it?

:::step{why="Below c stands A in the first rule, but B in the second."}
The second rule breaks it.
:::

:::step{why="M is reduced when B is on top, and A is below B."}
`S → b A B M C`, `M → ε { M.s = val[top - 1] }`
:::

:::answer
Now the value lies just below C in both rules.
:::

:::machine{#mv-marker spec="cd-07-ex-marker" depth="quick"}
:::
::::

::::example{#ex-procedure view="row" level="gate" title="The same in recursive descent" adds="inherited is a parameter, synthesized is the result" depth="quick"}
`T → F R { R.inh = F.val; T.val = R.syn }`, `R → * F R1 { R1.inh = R.inh * F.val; R.syn = R1.syn }`, `R → ε { R.syn = R.inh }`. Write R as a procedure.

:::step{why="The caller already knows inh, and it wants syn back."}
`R(inh)` returns syn.
:::

:::step{why="One case for each rule."}
```
R(inh):
  if next is *:  match *;  f = F();  return R(inh * f)
  else:          return inh
```
:::

:::answer
`T(): return R(F())`. For `3 * 5`: R(3), then R(15), which returns **15**.
:::
::::

:::pyq{id="cse-2009-cs-42" view="row" title="True statements about compilers" tests="trick-which-parser,fig-stack" depth="quick"}
:::
:::pyq{id="cse-2003-cs-18" view="row" title="Inherited attributes, bottom-up" tests="sl-def,fig-stack" depth="quick"}
:::
:::practice{id="nx-cd-07-03-q07" view="row" title="A minus and an inherited value" depth="quick"}
:::
:::practice{id="nx-cd-07-03-q08" view="row" title="How deep is the value?" depth="quick"}
:::

:::summary{title="On one screen" depth="quick"}
- Parent gets the value: synthesized. Child gets it: inherited.
- S-attributed: only synthesized. L-attributed: a child uses only the parent's inherited attributes and earlier brothers. S is part of L.
- Type in front: hand it down. Rules only at the ends: carry the names up.
- Dependency graph: a circle means no order; separate chains mean $\binom{m+n}{m}$ orders.
- S on any LR parser. L on LL(1), top-down or bottom-up with markers. L on every LR(1) grammar: false.
- On the stack an inherited value lies just below the right side.
:::

Next: [type checking](lesson:type-checking), the best-known use of attributes.
