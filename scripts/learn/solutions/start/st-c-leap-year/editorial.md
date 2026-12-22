## Intuition
Three rules with exceptions. Write them as one condition: divisible by 400, **or** divisible by 4 but not by 100.

## Approach
`leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0`. 2024: yes. 1900: divisible by 100, not 400: no. 2000: divisible by 400: yes.

## Why it works
The condition is the rule word for word: the "except" becomes `&& y % 100 != 0` and the "unless" becomes `|| y % 400 == 0`.

## Complexity
$O(1)$.

## Pitfalls
- Checking only `y % 4 == 0` calls 1900 a leap year.
- Print exactly `YES` or `NO`.
