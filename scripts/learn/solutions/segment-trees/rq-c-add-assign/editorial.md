## Intuition
Two kinds of range update need a tag that describes "what happens to every value below" in one step. Use (set, add): if set is present, every value becomes set; then add is added. Every mix of adds and assigns collapses into that form.

## Approach
1. Each node keeps sum, has (is a set pending), sv (the value to set) and ad (the add pending).
2. setAll(v, len, x): sum = x · len, has = true, sv = x, ad = 0. An assign wipes out older adds.
3. addAll(v, len, x): sum += x · len; if has, sv += x (fold it into the set), else ad += x.
4. push(v): if has, setAll both children with sv; if ad, addAll both children with ad; clear both.
5. The update and sum walks are the usual ones, pushing before going down.

In the sample, the array becomes 3 6 7 7 6 and the sum is 29.

## Why it works
Invariant: the values below v equal "apply the children's own state, then v's tag". Composing a new update with the tag keeps that form: assign after anything is just the assign; add after (set s) is (set s + x); add after (add a) is (add a + x). Pushing hands the composed tag to the children in the same order, so no update is lost or applied twice.

## Complexity
O(n) build, O(log n) per operation.

## Pitfalls
- Order matters: an add that came before an assign must disappear (setAll clears ad).
- When a set is pending, fold an add into sv instead of keeping both; otherwise push must apply them in the right order.
- Sums reach about 4·10¹⁶: 64 bits (BigInt in JavaScript).
