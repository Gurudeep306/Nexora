## Intuition
The judge compares your output with the expected text character by character, so the whole task is printing exactly `Hello, ` + name + `!`.

## Approach
Read the name as one word and print the greeting. For `Asha` the output is `Hello, Asha!`.

## Why it works
The output is built from fixed text and the input word, with nothing else added.

## Complexity
$O(L)$ time for a name of $L$ letters, $O(L)$ space.

## Pitfalls
- A missing space after the comma, a lowercase `h` or a missing `!` is Wrong Answer.
- Don't print prompts like "Enter your name": the judge sees them as output.
