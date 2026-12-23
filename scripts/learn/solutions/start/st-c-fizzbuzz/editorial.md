## Intuition
Check the strictest case first. A multiple of 15 is also a multiple of 3 and of 5, so it must be tested before them.

## Approach
For $i = 1..n$: if $i \bmod 15 = 0$ print `FizzBuzz`, else if $i \bmod 3 = 0$ print `Fizz`, else if $i \bmod 5 = 0$ print `Buzz`, else print $i$.

## Why it works
"Multiple of 3 and of 5" is the same as "multiple of 15" because 3 and 5 share no factor. Testing it first makes every branch match exactly the numbers the statement describes.

## Complexity
$O(n)$ time. Build the output in one buffer: printing 10⁴ lines one call at a time is slow in some languages.

## Pitfalls
- Testing `% 3` first prints `Fizz` for 15.
- Each word on its own line, capital first letter.
