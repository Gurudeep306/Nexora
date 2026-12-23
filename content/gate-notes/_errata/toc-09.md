# TOC errata, chapter 9: keys and prints that need a remark

`src/gate/questions.json` is not edited here. In every case the bank keeps the accepted key, and the lesson
says the flaw in a `:::note` beside the question.

- **cse-2017-1-cs-39** (key A): A is true, and B is true as well. The question says that $f$ is total. If
  $L_f$ is RE, compute $f(x)$ like this: run its recogniser on $x\#y$ for all $y$ in turns. Since $f(x)$
  exists, exactly one $y$ gets a yes, and that $y$ is the answer. So “$L_f$ is RE” already makes $f$
  computable, and the other direction holds because recursive implies RE. Two options are true in an MCQ.
  A is the stronger statement and stays the key. Lesson `decidable-recognisable`, example `ex-graph`.
- **cse-1995-a-10** (key C): the rule $b\alpha \to b$ makes the string shorter, so by the length rule the
  grammar is type 0. No option says that. C is accepted, because the left side has a context.
- **cse-2002-a-43** (key B): published keys differ between A and B. Declaration before use is the pattern
  $wcw$, which is not context-free, so B.
- **cse-1994-b-41-a** (key B): right as printed, because a block is **maximal**. Without that word the set has
  no gaps and would be regular (option A). The lesson shows both readings.
- **cse-2003-cs-15** (key D): “lexicographic (i.e., alphabetic)” must be read as length order. In dictionary
  order over $\{a, b\}$ infinitely many strings stand before `b`, and the usual argument fails.
