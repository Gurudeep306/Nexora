## Intuition
Comparing the two pieces letter by letter costs up to $n$ per question, $10^{10}$ in total. Prefix hashes turn each piece into a number in $O(1)$: equal strings always get equal hashes, and different strings almost never do.

## Approach
1. Choose a base $B$ and a prime $M$. Let $h[i]$ be the hash of the first $i$ letters: $h[i+1] = (h[i] \cdot B + s_i) \bmod M$, and $p[i] = B^i \bmod M$.
2. The hash of `s[l..r]` is $(h[r+1] - h[l] \cdot p[r-l+1]) \bmod M$.
3. Answer YES when the lengths match and the hashes match.

We use **two** independent moduli ($M_1 = 67108859$, $M_2 = 67108837$) and compare both hashes. Every product stays below $2^{53}$, so the same code is exact in JavaScript too.

Example `abcabc`: `s[0..2]` and `s[3..5]` are both `abc`, so their hashes agree: YES.

## Why it works
$h[r+1] = h[l] \cdot B^{r-l+1} + \text{hash}(s[l..r]) \pmod M$, because the letters after position $l$ were multiplied in after the first $l$. Subtracting leaves exactly the hash of the piece. Two different pieces of length $L$ collide modulo a prime $M$ for a random base with probability at most $L/M$ (a nonzero polynomial of degree $< L$ has fewer than $L$ roots). With two moduli the chance is about $(L/M)^2$ per question, far below the number of questions.

## Complexity
$O(n + q)$ time, $O(n)$ memory.

## Pitfalls
- Reduce the subtraction back into $[0, M)$: in C, C++, Java and JavaScript `%` keeps the sign.
- Check the lengths first: pieces of different lengths are never equal.
- One small modulus alone is not safe: about $\sqrt{M}$ different pieces already make a collision likely (the birthday paradox).
