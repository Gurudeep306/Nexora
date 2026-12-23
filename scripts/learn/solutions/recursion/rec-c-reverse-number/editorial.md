## Intuition
Carry the answer built so far in an accumulator: `rev(n, acc) = rev(n / 10, acc · 10 + n mod 10)`, and `rev(0, acc) = acc`. Every call’s result is just its inner call’s result, so this is a tail call and becomes a loop.

## Approach
`acc = 0; while n > 0: acc = acc · 10 + n % 10; n /= 10`. Print acc. Leading zeros of the reverse disappear by themselves, since they add 0 to an empty accumulator.

## Why it works
After k steps acc holds the last k digits of n in reverse order, and n holds the digits not yet moved. When n is 0, acc is the whole reverse.

## Complexity
$O(\log_{10} n)$ per number.

## Pitfalls
- n can be 10¹⁸ − 1, whose reverse is the same 18 nines: use 64-bit integers (BigInt in JavaScript).
- n = 0 prints 0.
