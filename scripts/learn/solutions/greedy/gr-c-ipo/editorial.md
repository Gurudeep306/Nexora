## Intuition
Capital only grows, so a project you can afford now stays affordable forever. Among the projects you can afford, the one with the biggest profit is never a worse pick: it raises your capital the most, which can only unlock more.

## Approach
Sort projects by capital needed. Keep a max-heap of profits of affordable projects. Repeat k times: push every project with c ≤ W (a pointer walks the sorted list), and if the heap is empty stop; otherwise pop the largest profit and add it to W. Print W.

## Why it works
Exchange argument: take an optimal plan whose first pick is not the largest affordable profit p*. Swap the first project for p* (if p* appears later, swap their positions). Capital after every step is at least as large as before, so every later project is still affordable, and the final capital is at least as large. Repeat for each step.

## Complexity
$O(n \log n)$ time, $O(n)$ space.

## Pitfalls
- Stop early when nothing is affordable; k may be far larger than n.
- Each project runs at most once: popping removes it.
