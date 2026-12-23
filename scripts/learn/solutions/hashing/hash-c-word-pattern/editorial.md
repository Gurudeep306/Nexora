## Intuition
It is the same-shape problem with words on one side: letter i must match word i one-to-one. Two maps (letter → word and word → letter) check both directions.

## Approach
If the counts differ, NO. Otherwise for each i with letter p and word w:
- if p is mapped, it must map to w; if w is mapped, it must map to p;
- if neither is mapped, map both.

"abba" + "dog cat cat dog" → a↔dog, b↔cat: YES. "aaaa" + "dog cat cat dog": a is dog, then cat: NO.

## Why it works
The two maps together hold a bijection between the letters and words seen so far, and every position is checked against it, so YES means one consistent one-to-one match exists.

## Complexity
O(total length) expected time.

## Pitfalls
- Only one direction: "ab" + "x x" maps a→x and b→x; the word→letter map catches it.
- Different numbers of letters and words: NO.
