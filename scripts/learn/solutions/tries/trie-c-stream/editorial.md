## Intuition
A word ends at the newest letter when the word, read backwards, matches the stream read backwards from that letter. So store every word reversed in a trie, and after each letter walk the trie from the newest letter towards older ones. Reaching a ★ means a word ends here; a missing edge means none can.

## Approach
1. Insert every word reversed.
2. For each position i of the stream: walk from the root along s[i], s[i − 1], …; output 1 as soon as a ★ is reached, 0 if the walk falls off or the stream runs out.

With words `cd f kl`, the reversed trie holds `dc`, `f`, `lk`. At the letter d the walk reads d then c and meets the ★ of `dc`: output 1.

## Why it works
s[j … i] equals a word w exactly when s[i], s[i − 1], …, s[j] spells w reversed, which is a root-to-★ path in the reversed trie. Walking backwards from i explores exactly those paths.

## Complexity
O(|s| · L) for words of length at most L: each walk stops after at most L letters. (Aho–Corasick reaches O(|s| + matches), but this is simpler and fast enough here.)

## Pitfalls
- Insert the words reversed, and walk backwards: forwards walks would need to start at every older position.
- Stop each walk at the first ★; one match is enough.
