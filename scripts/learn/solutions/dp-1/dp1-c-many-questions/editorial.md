## Intuition
Answering each question with its own loop costs O(n) per question: $10^5 \times 10^6$ is far too much. But every question reads the same table, ways[n] for steps of 1, 2 or 3. Fill it once up to the largest n asked, then each answer is one lookup.

## Approach
Read all the questions, let `top` be the largest n. Fill `ways[0] = 1`, `ways[i] = ways[i − 1] + ways[i − 2] + ways[i − 3]` (terms with negative index count 0) up to `top`, mod $10^9 + 7$. Print `ways[n]` for each question.

ways = 1, 1, 2, 4, 7, 13, …

## Why it works
The last move into step i was 1, 2 or 3 steps, three disjoint groups of routes, so the counts add. A bottom-up table is computed independent of the question, so one fill serves every question.

## Complexity
$O(\text{top} + q)$ time, $O(\text{top})$ memory.

## Pitfalls
- Print with one buffered write: $10^5$ separate prints are slow in some languages.
- This is where bottom-up beats top-down: the whole table is needed anyway.
