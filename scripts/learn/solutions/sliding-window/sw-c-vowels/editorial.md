## Intuition
A window does not have to keep a sum. Any number that changes predictably when one letter enters and one leaves works the same way: here, how many vowels the window holds.

## Approach
c = vowels in s[0..k − 1], best = c. For r = k … n − 1: c += isVowel(s[r]) − isVowel(s[r − k]); best = max(best, c).

For "abciiidef" with k = 3: abc 1, bci 1, cii 2, iii 3, iid 2, ide 2, def 1. Best 3.

## Why it works
After each step c counts the vowels of s[r − k + 1..r]: the entering letter adds one if it is a vowel, the leaving letter takes one away if it was. Every window is visited once.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Read the string with its line break removed, or the newline may be counted as a letter.
- Recounting each window is O(n · k), too slow for n = 10⁶ and large k.
