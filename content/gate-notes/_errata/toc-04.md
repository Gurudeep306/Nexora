# Theory of Computation, chapter 4: errata (internal)

Past questions of this chapter whose printed text does not fit the accepted key. Each one was worked out
again by `_checks/toc/ch04_pyqs.py`; the lessons tell the student in a `:::note` where it matters.

| Question | What is wrong | What we teach |
|---|---|---|
| `cse-2020-cs-7` | No option describes the language exactly. D makes only strings with an odd number of 1s but misses `01`; B misses `10`, C misses `01`, A makes `1111`. | D is the accepted key. The note in `regex` says what each option loses. |
| `cse-1992-a-2-xvii` | Option B is printed without its outer star, and is false as printed: $r^*s^*$ is not $(r+s)^*$. | Read $(r^*s^*)^* = (r+s)^*$. Accepted key A, B. |
| `cse-1998-a-12` | `1101` is missing from option D's language as well as C's. | Accepted key C; the note names D. |
| `it-2007-cs-73` | Options C and D are printed the same. | Accepted key C; the note says so. |
| `it-2004-it-41` | $\delta(B,a)$ is printed twice, with two values. | Read the first as $\delta(B,b)=B$; then option B fits exactly. The other reading fits no option. |
| `it-2005-cs-39` | Some reprints lose the $\varepsilon$ in $Z \to Sa \mid \varepsilon$. | The bank has the full rule; 3 states. |

Seven past questions (IT 2004 Q7; IT 2007 Q46, Q49, Q71, Q72, Q73; CSE 1997 Q44) were stored so that the
site drew them wrongly: stars read as italics, or grammar rules run together on one line. The text is
corrected through `src/gate/fixes/`; the expressions, grammars and keys are unchanged.
