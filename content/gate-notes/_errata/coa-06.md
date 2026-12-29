# Chapter 6, "Data path and control": keys worth a second look

No key is wrong. Two questions leave something open, and the lessons say how they are read.

- `cse-1997-a-38` (key C, 8 bits): "none or upto six micro operations" means any number of the six at once, so one bit for each: 2 + 6 = 8. If at most one of the six could be on, 7 codes would need 3 bits, 5 in all, which is option B.
- `cse-2005-cs-80` (key B, 3 cycles): only when PC goes to MAR and to the ALU in one cycle, and PC + 1 crosses the bus while memory is read. `_control.py` finds 3 as the minimum by trying every sequence.
