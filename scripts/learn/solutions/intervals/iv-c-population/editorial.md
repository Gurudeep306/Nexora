## Intuition
There are only 101 years, so a difference array over the years is tiny. A birth adds one person from year b on, a death removes them from year d on; a running sum gives the population of every year.

## Approach
Make d indexed by year from 1950 to 2050. For each person: d[b] += 1 and d[death] −= 1. Walk the years in order with run += d[y], and remember the first year where run is larger than every earlier year.

For (1950, 1961), (1960, 1971), (1970, 1981): 1960 has 2 people (the first is alive until 1960, inclusive), and no year has more. The answer is 1960.

## Why it works
The running sum at year y counts people with b ≤ y minus people with death ≤ y, which is the people with b ≤ y < death: those alive in y. Walking upward with a strict "larger than" keeps the earliest year with the maximum.

## Complexity
O(n + Y) time with Y = 101 years.

## Pitfalls
- A person is not counted in their death year, so subtract at d, not d + 1.
- Use a strict comparison so ties keep the earlier year.
