## Intuition
Look at the two ends of `s[i..j]`. If they match, they already mirror each other: fix the inside. If not, one of them needs a partner inserted at the other end; then that letter is done, and a shorter piece remains.

## Approach
`F[i][j]` = fewest insertions for `s[i..j]`, 0 for pieces of length ≤ 1.
- `s[i] = s[j]`: `F[i][j] = F[i + 1][j − 1]`;
- otherwise: `F[i][j] = 1 + min(F[i + 1][j], F[i][j − 1])`.

Two rows, i going down. Equivalently, the answer is n − LPS(s): keep the longest palindromic subsequence and give every other letter a mirror partner.

"mbadm": m…m match, then "bad" needs 2. Answer 2.

## Why it works
In the final palindrome, the outermost letters are equal. If the two ends of s are equal they can be that pair. If not, one of them is matched with an inserted copy, which costs 1 and leaves the rest. The minimum over both choices is optimal.

## Complexity
$O(n^2)$ time, $O(n)$ memory.

## Pitfalls
- Inserting is not the same as changing letters: "ab" needs 1 insertion (aba or bab), and so does a change; "abc" needs 2 insertions but 1 change.
- Fill i downward so that row i + 1 is ready.
