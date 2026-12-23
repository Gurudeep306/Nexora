## Intuition
Think of accounts as nodes and a shared phone number as an edge between them. People are the connected groups. Union-find builds the groups as you read: remember the first account that used each number, and join every later account that uses it to that first one.

## Approach
A map `owner` from phone number to the first account seen with it. For account p and each of its numbers x: if `owner[x]` exists, union it with p; otherwise set `owner[x] = p`. At the end, each root is one person; collect the root sizes, sort them in decreasing order, and print their count and the list. (Without a hash map, as in the C version: sort the pairs (number, account) and union neighbours with the same number.)

## Why it works
Joining every user of a number to its first user puts all of them in one group, which is the same as joining them all pairwise. Chains of shared numbers merge transitively through the union-find. So the final groups are exactly the connected components.

## Complexity
$O(L\,\alpha(n))$ with a hash map (or $O(L \log L)$ with sorting), where L is the total number of phone numbers; $O(L)$ memory.

## Pitfalls
- An account may list the same number twice: union with yourself is harmless, but don't count it.
- Trying to union every pair of accounts that share a number is quadratic for a popular number.
