## Intuition
Read the packed string left to right as pairs: one letter, then all the digits that follow it. The digits form one number, which may have several digits.

## Approach
At position i, take the letter `ch = t[i]`. Move j forward while `t[j]` is a digit, building `k = k·10 + digit`. Append ch k times. Continue from j.

Example: `x12` → letter x, digits `12` → twelve x's.

## Why it works
Letters and digits never mix inside one part, so "a letter followed by its maximal run of digits" splits the string into exactly the stored pairs.

## Complexity
O(packed length + unpacked length).

## Pitfalls
- Reading only one digit after each letter breaks `c12` into "c1" and a stray "2".
- Build the output in one buffer; printing letter by letter with a flush each time is slow.
