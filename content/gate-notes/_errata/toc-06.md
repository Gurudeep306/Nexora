# Theory of Computation, chapter 6 (context-free grammars): notes on the sources

Every key was worked out again by `_checks/toc/ch06_pyq.py`. No key changed. Four printed questions
are not exact, and the lessons say so where the question appears.

| Question | What is not exact | What the lesson says |
|:--|:--|:--|
| `it-2008-it-34` | The grammar also makes `1` (from B with $n = 0$). No option includes it. | Mark B, which matches every other string. |
| `it-2006-cs-34`, `cse-2000-b-7-b` | The key is $j \ge i$, but `b`, `bb`, … are not generated. The exact condition is $j \ge i \ge 1$, or both 0. | The key, and the exact condition. |
| `it-2007-cs-48` | With the printed rule `B → yBB` only (iii) and (iv) are generated and no option fits. | Key C belongs to `B → xBB`. |
| `cse-2006-cs-85` | Option D is printed in some copies as a second copy of option A. | Nothing: the bank has the corrected option, and the answer is A. |

Older step-by-step texts in `questions.json` contradict the key for `cse-2026-1-cs-42` and
`cse-1998-b-66-c`. The site shows `src/gate/solutions/`, which is right for both: B and D, and “not
inherently ambiguous”.
