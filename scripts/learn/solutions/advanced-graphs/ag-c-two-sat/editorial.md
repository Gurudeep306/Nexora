## Intuition
Each wish "a or b" is two implications: if a is false then b must be true, and if b is false then a must be true. Draw them as arrows between the 2n literals. Every friend can be happy unless some topping is forced both on and off.

## Approach
Number literal x as 2x − 1 and ¬x as 2x, so the negation of a literal flips between the pair. For each wish (a, b) add arrows ¬a → b and ¬b → a. Run Tarjan on the 2n literals. Print NO if some x and ¬x share a component, YES otherwise.

## Why it works
In one component every literal forces every other, so x and ¬x together are a contradiction. If no pair shares a component, set x true when comp[x] < comp[¬x] (Tarjan closes components in reverse topological order). Then no arrow leads from a true literal to a false one, so every wish holds (Aspvall, Plass and Tarjan, 1979).

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Adding only one of the two arrows per wish.
- A wish "x or x" forces x: it gives the arrow ¬x → x twice, which is fine.
- A wish "x or ¬x" is always true; its arrows x → x and ¬x → ¬x are harmless.
