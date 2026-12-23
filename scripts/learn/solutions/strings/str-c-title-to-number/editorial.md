## Intuition
Column names are numbers written in base 26, with digits A = 1 … Z = 26 (there is no zero digit). Reading a base-26 number works like reading a decimal one: multiply what you have by the base, then add the next digit.

## Approach
`n = 0`; for each letter `c`: `n = n * 26 + (c - 'A' + 1)`.

Example `AB`: A → 1; B → 1·26 + 2 = 28.

## Why it works
After reading the first i letters, `n` is the value of that prefix. Appending a letter shifts every earlier letter one place left (×26) and adds the new one, exactly as appending a digit to a decimal number multiplies by 10 and adds it.

## Complexity
Time $O(L)$ for L letters, space $O(1)$.

## Pitfalls
- Seven letters can reach about 8·10⁹: use a 64-bit integer.
- The letter value is `c - 'A' + 1`, not `c - 'A'`.
