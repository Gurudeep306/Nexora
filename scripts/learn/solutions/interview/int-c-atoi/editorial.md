## Intuition
There is no algorithm to discover here; the whole problem is the edge cases. Write the rules as a small state machine (spaces → sign → digits → stop) and test every edge: empty line, sign with no digits, `+-12`, leading zeros, and values just past the 32-bit limits.

## Approach
1. Skip spaces.
2. If the next character is `+` or `-`, remember the sign and move on (only one sign).
3. Read digits, building the value. As soon as it passes 2³¹, cap it there: the final value will be clamped anyway, and capping stops overflow even with 30 digits.
4. Apply the sign and clamp to [−2³¹, 2³¹ − 1].

Example: `   -42 apples` → −42; `-91283472332` → −2147483648; `words and 987` → 0.

## Why it works
The steps follow the rules one by one. Capping at 2³¹ keeps exactly the information clamping needs: any magnitude ≥ 2³¹ clamps to 2³¹ − 1 when positive and to −2³¹ when negative.

## Complexity
O(length) per line.

## Pitfalls
- Read lines exactly: a line can be empty or only spaces, and must give 0.
- `-0` is 0, and `+-12` is 0 (the second sign is not a digit).
- Without the cap, 30 digits overflow even a 64-bit integer.
