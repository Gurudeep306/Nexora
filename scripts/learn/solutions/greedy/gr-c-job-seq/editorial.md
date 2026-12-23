## Intuition
Take jobs from the richest down. Give each the **latest** free hour that still meets its deadline: early hours are the scarce ones, needed by jobs with tight deadlines.

## Approach
At most n hours can ever be used, so clamp each deadline to n. Sort by profit, largest first. For each job find the latest free hour h ≤ its deadline; if h ≥ 1, take the job and mark h used.

Finding "latest free hour ≤ d" one hour at a time is O(n²). Use union-find: `parent[h]` points to a free hour ≤ h (0 means none). After using hour h, set `parent[h] = h − 1`. With path compression each query is almost O(1).

## Why it works
Exchange: let J be the richest job and O an optimal set without J. If J's chosen hour is empty in O, add J (more profit). Otherwise replace the job in that hour by J; it pays no more than J. And taking the latest hour is safe: any schedule can be rearranged so the jobs keep their hours, because a job that could use an earlier hour can use any hour before its deadline. (Sets of jobs that can all meet their deadlines form a matroid, which is why richest-first is optimal.)

## Complexity
$O(n \log n)$ for the sort; the union-find part is nearly linear.

## Pitfalls
- Deadlines go to 10⁹: clamp to n before indexing.
- Profits sum to 2·10¹⁴: 64-bit.
- Without path compression the finds can degrade to O(n) each.
