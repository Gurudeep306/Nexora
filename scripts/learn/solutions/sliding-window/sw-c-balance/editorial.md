## Intuition
Replacing a substring lets you rewrite it freely, so only the letters **outside** it are fixed. The string can be balanced exactly when no letter appears more than n / 4 times outside the window (the window then supplies whatever is short). Find the shortest such window.

## Approach
q = n / 4. Let out[c] = count of c outside the window, starting with the whole string. If every out[c] ≤ q already, print 0. Otherwise, for each r: out[s[r]] −= 1 (it is now inside); while every out[c] ≤ q, record r − l + 1, then out[s[l]] += 1 and l += 1.

For "QQQW" (q = 1): the window "QQ" leaves Q and W outside, one each, so 2.

## Why it works
If some letter appears more than q times outside, no replacement inside can lower that count, so the window fails. If every letter appears at most q times outside, the window has exactly enough room to add the missing copies (the totals add to n). Growing the window only lowers outside counts, so validity is monotone and the grow-and-shrink scan finds the shortest valid window.

## Complexity
O(n) time (four letters checked per step), O(1) memory.

## Pitfalls
- The test is on the letters outside the window, not inside it.
- An already balanced string needs 0, which the scan alone would not report.
