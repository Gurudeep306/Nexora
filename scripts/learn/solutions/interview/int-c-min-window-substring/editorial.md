## Intuition
Grow a window to the right until it holds every needed letter, then shrink it from the left as far as it stays valid; record it; break it by removing one needed letter; repeat. Keep a count of what is still **missing**, so "is it valid?" is one comparison instead of checking 26 letters.

## Approach
`need[c]` = copies of c still needed (from B); `missing = |B|`. For each right end r: if `need[A[r]] > 0`, `missing −= 1`; then `need[A[r]] −= 1`. When `missing == 0`: move left past letters with `need < 0` (extras), record the window if strictly shorter than the best, then give back A[left] (`need += 1`, `missing += 1`) and step left once more.

Example: A = `adobecodebanc`, B = `abc` → `banc`.

## Why it works
`need[c] < 0` means the window holds more c than B asks for, so such a letter on the left can go without breaking validity; the first letter with `need == 0` cannot. So each recorded window is the shortest valid one ending at r. Every right end is tried, and recording only on a strictly shorter length keeps the leftmost among equals.

## Complexity
O(|A| + |B|) time, O(alphabet) memory.

## Pitfalls
- Counting distinct letters instead of copies: B = `aa` needs two a's.
- Using ≤ when comparing lengths returns a later window of the same length.
- Rebuilding a 26-letter check every step is O(26·n), fine here, but the `missing` counter is the clean answer.
