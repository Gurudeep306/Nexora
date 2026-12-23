## Intuition
A booking adds c to a whole range of flights. Writing it into every flight costs up to n steps per booking. Instead, note where the range starts (+c) and where it stops (−c after b); a running sum spreads it over the range.

## Approach
Make d of size n + 2. For each booking (a, b, c): d[a] += c and d[b + 1] −= c. Then the answer for flight i is d[1] + d[2] + … + d[i]: print the running sum for i = 1 to n.

For n = 5 and bookings (1, 2, 10), (2, 3, 20), (2, 5, 25): d = [_, 10, 45, −10, −20, 0, −25]. Running sums: 10, 55, 45, 25, 25.

## Why it works
The running sum at i includes +c from every booking with a ≤ i, and −c from every booking with b + 1 ≤ i. What remains is c for every booking with a ≤ i ≤ b, exactly the seats on flight i.

## Complexity
O(n + k) time and O(n) memory.

## Pitfalls
- Both ends are included, so subtract at b + 1 and size the array n + 2.
- A flight can collect 2·10⁵ × 10⁴ = 2·10⁹ seats, above the 32-bit limit: use 64-bit sums.
