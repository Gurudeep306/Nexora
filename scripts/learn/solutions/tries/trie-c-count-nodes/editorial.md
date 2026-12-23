## Intuition
A trie has exactly one node for every distinct non-empty prefix of the words, plus the root. So count the nodes by building the trie: a node is created only the first time its prefix appears.

## Approach
1. Start with just the root.
2. For each word, walk from the root letter by letter. When the edge for a letter is missing, create a node and add 1 to the count.
3. Print the count.

For `car cat cart dog do`: car makes 3 nodes, cat 1 (t), cart 1, dog 3 and do 0, so 8.

## Why it works
Two words reach the same node exactly when they share that prefix, and a node is created only when its prefix is new. So the number of created nodes equals the number of distinct prefixes.

## Complexity
O(S) time and O(S · 26) memory for total length S.

## Pitfalls
- Do not count the root.
- Duplicate words create nothing the second time.
