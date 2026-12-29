# COA errata, chapter 3: keys and prints that need a remark

`src/gate/questions.json` is not edited here. The bank keeps the accepted key, and the lesson says the flaw in a
`:::note` beside the question.

- **it-2004-it-50** (key A, 1.155): the ratio “fixed point operations is 2:3” names only one of its two sides. As
  fixed : floating = 2 : 3 the speedup is $8 / (2/1.1 + 6/1.2) = 1.173$, which is no option. As floating : fixed
  = 2 : 3 it is $7 / (4/1.2 + 3/1.1) = 1.155$, option A. Lesson `amdahls-law`, note `note-it-2004`. Checked in
  `_checks/coa/ch03_amdahl.py`.
