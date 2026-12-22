---
id: countability
subject: toc
chapter: undecidability
title: "Countable and uncountable"
order: 1
prerequisites: []
pyq_topics: [toc/tm]
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, machine and answer is worked out by _checks/toc/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (toc/tm); every key derived again in _checks/toc/ch10_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 4.2."
updated: "2026-12-22"
---

There are more languages than Turing machines. So most languages have no machine at all, and that one
fact is where undecidability begins. By the end you can say at sight which sets can be listed.

## Can you put it in a list?

A set is **countable** when its members can be written in one list, first, second, third, so that
every member turns up at some finite place. The list may go on for ever.

:::machine{#fig-diagonal spec="toc-10-diagonal" depth="quick"}
:::

The strings fit in a list. The languages do not. Whatever list you offer, flip the diagonal and you
hold a language that is not in it.

## Which of these sets is countable?

**Spot it:** “set of all strings”, “all languages”, “all regular languages”, “all C programs”.

Ask one question: **is each member described by one finite string?** A machine, a grammar and a
program are finite strings. A language in general is an infinite set of strings, and has no such
description.

:::machine{#try-diagonal spec="toc-10-try-diagonal" depth="quick"}
:::

**Rule:** described by a finite string: countable. Any language at all: uncountable.

::::example{#ex-count-sets level="easy" title="Four sets in four lines" depth="quick"}
Over $\{0,1\}$: all strings, all CFLs, all RE languages, all languages that are not RE. Which are countable?

:::step{why="Give each member a finite name if you can."}
A string is its own name. A CFL is named by a grammar, and an RE language by a Turing machine. All three are countable.
:::

:::step{why="Take a countable set away from an uncountable one."}
All languages are uncountable, and the RE ones are countable. What is left must be uncountable.
:::

:::answer
The first three. The languages that are **not RE** are uncountable.
:::
::::

:::trap{#trap-complement title="The “non-” sets" depth="quick"}
Finite languages, regular languages, CFLs and RE languages are countable. So non-regular, non-context-free and non-RE languages are all **uncountable**: take a list away from what cannot be listed.
:::
:::pyq{id="cse-2019-cs-34" view="row" title="Four sets, S1 to S4" tests="ex-count-sets,trap-complement" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-16" view="row" title="A set and its power set" tests="fig-diagonal" depth="quick"}
:::
:::pyq{id="cse-1997-a-19" view="row" title="The one that is not countable" tests="ex-count-sets" depth="quick"}
:::
:::practice{id="nx-toc-10-01-q01" view="row" title="Five sets over one alphabet" depth="quick"}
:::
:::practice{id="nx-toc-10-01-q02" view="row" title="Take one set away from another" depth="quick"}
:::
:::practice{id="nx-toc-10-01-q03" view="row" title="The place of a string in the list" depth="quick"}
:::

## Numbers that encode strings and machines

**Spot it:** prime numbers $p_i$, a product such as $\prod p_i^{g(a_i)}$, and “which number is a code?”

A string can be packed into one number. The first letter sets the power of 2, the second the power
of 3, and so on. Factor the number and the string comes back.

:::machine{#fig-code spec="toc-10-list-code" depth="quick"}
:::

**Rule:** primes in order with no gap, and every power must itself be a code.

::::example{#ex-decode level="medium" title="Unpack one number" depth="quick"}
Letters: x has code 2, y has 3, z has 4. Which list of strings is $2^{36} \cdot 3^{8}$?

:::step{why="Outside: the powers are the codes of the strings."}
2 and 3, no gap. So there are two strings, with codes 36 and 8.
:::

:::step{why="Inside: factor each power again."}
$36 = 2^2 \cdot 3^2$ is `xx`. $8 = 2^3$ is `y`.
:::

:::answer
The list is ⟨`xx`, `y`⟩.
:::
::::

:::trick{#kill-codes title="Test the options in this order" depth="quick"}
1. A prime skipped outside? Cross it out.
2. A prime skipped inside a power? Cross it out.
3. Is an inner power no letter? Cross it out.
:::
:::pyq{id="cse-2003-cs-39" view="row" title="Three equal powers" tests="ex-decode,kill-codes" depth="quick"}
:::
:::practice{id="nx-toc-10-01-q04" view="row" title="Which number is a list?" depth="quick"}
:::
:::practice{id="nx-toc-10-01-q05" view="row" title="Codes below 100" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Countable means it fits in one list, finite or not.
- All strings, all programs, all machines, all grammars: countable.
- Regular, context-free, recursive and RE languages: countable, one machine or grammar each.
- All languages: uncountable, by the diagonal.
- Non-regular, non-CFL, non-RE languages: uncountable.
- Prime codes: no prime skipped outside, none skipped inside, every inner power is a letter.
:::

Next: [the halting problem](lesson:halting), the diagonal turned on machines themselves.
