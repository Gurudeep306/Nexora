# Theory of Computation, chapter 3: errata (internal)

Past questions whose printed text, figure or key has a flaw. Every other key of the chapter is derived again
in `_checks/toc/ch03_pyqs.py` and agrees with the bank.

| Question | What is wrong | What the lesson does |
|---|---|---|
| `cse-2008-cs-49` | No option is the product Z × Y as printed. The key, A, has the two targets of row S swapped (it should be S: a → P, b → Q). Option B has one wrong cell (P on b). An independent copy of the paper prints the same tables, so the misprint is in the paper itself. The key is left as published. | Says so in a note beside the question (`product-and-complement`, `note-08-49`) |
| `cse-2000-a-2-8` | The languages {ε} and a⁺ also have 2-state minimal DFAs over {a}, so no option is strictly right. D is the accepted key. | Note `note-00-28` in `minimise-dfa` |
| `it-2007-cs-50` | Some arrow labels of P and Q cannot be read in the scan. They were worked out: of all labellings of the drawn arrows, exactly one gives option A as the product, has the start labels that can be read, and has the moves in the product rows published with the accepted answer. `ch03_pyqs.py` repeats the search. | The figure is redrawn with these labels, and the solution shows the product |
