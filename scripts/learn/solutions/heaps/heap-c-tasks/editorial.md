## Intuition
"Highest priority first, then alphabetical" is a two-part key. A heap does not care how complicated the order is, as long as you give it one comparison that says which task comes out first. Most of the work is writing that comparison correctly in each language.

## Approach
Keep a heap of (priority, name) where a task comes first when its priority is larger, or the priorities are equal and its name is smaller.
- `add name p`: push.
- `next`: print EMPTY if the heap is empty, else pop and print the name.

In Python, push (−p, name) into heapq: tuples compare item by item, so −p handles "largest first" and the name breaks ties. In C++, a `priority_queue` of (−p, name) with `greater<>` does the same.

## Why it works
A heap always returns the entry that is first under its comparison. Here that is exactly the task the statement asks for. Equal names with equal priorities are interchangeable, so the output does not depend on which copy comes out.

## Complexity
O(log q) per operation, each string comparison O(10). O(q) memory.

## Pitfalls
- C++'s `priority_queue` is a max-heap: with a custom comparator, "less" means "comes out *later*".
- Java's `PriorityQueue` with `(x, y) -> y.p != x.p ? Integer.compare(y.p, x.p) : x.name.compareTo(y.name)` is the right order; flipping only one part is a classic bug.
- Alphabetical order of lowercase strings is plain byte order: "ab" comes after "a".
