## Intuition
This is a reversal in which only some cells take part. Each pointer skips the consonants it stands on, and when both stand on vowels they swap.

## Approach
lo = 0, hi = n − 1. While lo < hi: if s[lo] is not a vowel, lo += 1; else if s[hi] is not a vowel, hi −= 1; else swap them and move both inwards.

For "hello": lo stops at e, hi stops at o; swap: "holle".

## Why it works
The vowels, read from the front, meet the vowels read from the back in pairs: the first with the last, the second with the second last, and so on. Swapping each pair reverses their order; consonants are never touched.

## Complexity
O(n) time, O(1) extra memory beyond the string.

## Pitfalls
- Upper-case vowels count too: "aA" becomes "Aa".
- Check `lo < hi` inside the skips as well, or a pointer can run past the other.
