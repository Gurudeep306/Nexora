# Databases, chapter 13: what was found on the way

## it-2007-cs-66: as printed, no option is strict in both programs (key C)

The question asks which option keeps **strict two-phase locking** for both transactions: 2PL, and every **X** lock stays until the commit.
$T_1$ only reads A and writes B. $T_2$ only reads B and writes A.

| Option | S1 | S2 |
|---|---|---|
| A | writes B with only lock-S(B): not allowed | writes A with only lock-S(A): not allowed |
| B | lock-X(A), and unlock(A) before the commit: not strict | lock-X(A), and unlock(A) before the commit: not strict |
| C | lock-S(A), lock-X(B); unlock(A) before the commit is a shared lock, unlock(B) after it: **strict** | lock-X(A), and **unlock(A) before the commit**: not strict |
| D | unlock(B), an X lock, before the commit: not strict | unlock(A), an X lock, before the commit: not strict |

So nothing is right as printed. C is the only option with one strict program. Its S2 becomes strict when its two unlocks change places:
`unlock(B); commit; unlock(A)`. That is the mirror image of its S1, so a slip in the paper is the likely reason, and **C is the answer that was meant**.
In our bank the key C is marked "solved", which means it was worked out and not taken from an official key.

Checked by `which_is_strict()` in `_checks/dbms/ch13_tricks.py`, which reads the printed programs from the bank and judges each of the eight. The lesson says the same in a note under the question.
