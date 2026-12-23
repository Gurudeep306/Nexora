## Intuition
Checking every substring for repeats is O(n²) or worse. Keep one **window with no repeats** and slide it: when the next character already appears inside the window, the window must start just after that earlier copy. Nothing before that point can be part of a valid window ending here.

## Approach
Keep `last[c]`, the last index of each character, and the window start `left`. For each `right`:
1. If `last[s[right]] ≥ left`, jump `left` to `last[s[right]] + 1`.
2. Set `last[s[right]] = right` and update the best length `right − left + 1`.

Example: `abcbdeafbc`. At index 3 the `b` repeats the one at 1, so left jumps to 2; the window `cbdeaf` (indexes 2 to 7) gives 6.

## Why it works
Invariant: s[left..right] has no repeated character, and it is the longest such window ending at `right`. A copy of s[right] before `left` is already outside the window, which is why the check is `≥ left`; a copy inside forces the start past it, and no smaller jump would remove the repeat.

## Complexity
`right` moves n times and `left` only moves forward, so O(n) time. Memory O(alphabet) for `last`.

## Pitfalls
- Without the `≥ left` test, `abba` moves left backwards at the last `a` and reports 3 instead of 2.
- Upper and lower case are different characters.
