## Intuition
In a sorted list, all words that start with a prefix sit next to each other, and the first of them is where the prefix itself would be inserted. So sort once; for each typed prefix, binary search its insertion point and look at the next three words.

## Approach
- Sort the product names.
- For each prefix `w[0..i]`: `j = lower_bound(products, prefix)`. Take `products[j], products[j+1], products[j+2]` while they exist and start with the prefix.

## Why it works
Every word that starts with the prefix compares ≥ the prefix, and every word ≥ the prefix that does not start with it is larger than all words that do. So the matching words form one block starting at `j`, already in alphabetical order.

## Complexity
$O(n \log n \cdot L)$ to sort and $O(|w| \cdot \log n \cdot L)$ for the searches, with L the name length. A trie storing the top three names at each node answers each letter in O(1) after building: worth it when the same products serve many searches.

## Pitfalls
- Names may repeat: duplicates are separate suggestions.
- Once no word matches a prefix, no longer prefix matches either (the output is `-` from then on).
