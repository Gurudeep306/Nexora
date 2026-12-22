# Theory of Computation, chapter 3: errata (internal)

Past questions whose printed text, figure or key has a flaw. Every other key of the chapter is derived again
in `_checks/toc/ch03_pyqs.py` and agrees with the bank.

| Question | What is wrong | What the lesson does |
|---|---|---|
| `cse-2008-cs-49` | No option is the product Z × Y as printed in the bank. The key, A, has the two targets of row S swapped (it should be S: a → P, b → Q). Option B has one wrong cell (P on b). The key is left as published. Someone should compare the option tables with the scan of the paper. | Says so in a note beside the question (`product-and-complement`, `note-08-49`) |
| `cse-2000-a-2-8` | The languages {ε} and a⁺ also have 2-state minimal DFAs over {a}, so no option is strictly right. D is the accepted key. | Note `note-00-28` in `minimise-dfa` |
| `it-2007-cs-50` | The arrow labels of P and Q cannot be read in the scan, so the key, A, could not be derived. The program checks only that A and C are deterministic, that B and D are not, and that the four options accept different languages. | The question is asked as it is |
