import { codeQ } from '../../assemble'

const T = 'start'

/** Judged coding problems — one per problem in scripts/learn/problems/start.py. */
export const codeQuestions = [
  codeQ(T, 'st-c-hello', 'how-this-course-works', 'Say hello', 'easy', 'Read one name and greet it.'),
  codeQ(T, 'st-c-sum-three', 'how-this-course-works', 'Add three numbers', 'easy', 'Read three integers and print their sum.'),
  codeQ(T, 'st-c-max-array', 'what-is-an-algorithm', 'The tallest card', 'easy', 'Print the height of the tallest of n cards. Heights can be negative.'),
  codeQ(T, 'st-c-first-max-pos', 'what-is-an-algorithm', 'Where is the tallest?', 'easy', 'Print the position (counting from 1) of the tallest card. If several cards share the greatest height, print the first such position.'),
  codeQ(T, 'st-c-digit-sum', 'dry-runs', 'Sum of the digits', 'easy', 'Print the sum of the decimal digits of n.'),
  codeQ(T, 'st-c-reverse-number', 'dry-runs', 'Reverse a number', 'easy', 'Write the digits of n in reverse order and print the number they make. Leading zeros disappear: 1200 reversed is 0021, which is the number 21.'),
  codeQ(T, 'st-c-count-digits', 'dry-runs', 'How many digits?', 'easy', 'Print how many digits n has. The minus sign is not a digit, and 0 has one digit.'),
  codeQ(T, 'st-c-palindrome-number', 'dry-runs', 'Palindrome number', 'easy', 'A number is a palindrome if it reads the same forwards and backwards, like 12321. Is n a palindrome?'),
  codeQ(T, 'st-c-grade', 'pseudocode', 'Marks to grade', 'easy', 'Convert marks to a grade: A for 90 and above, B for 75 to 89, C for 60 to 74, D for 40 to 59, and F below 40.'),
  codeQ(T, 'st-c-leap-year', 'pseudocode', 'Leap year', 'easy', 'A year is a leap year if it divides by 4, except years that divide by 100, which are leap years only if they also divide by 400. So 2024 and 2000 are leap years; 2023 and 1900 are not.'),
  codeQ(T, 'st-c-fizzbuzz', 'pseudocode', 'FizzBuzz', 'easy', 'Print the numbers from 1 to n, one per line, but print Fizz instead of multiples of 3, Buzz instead of multiples of 5, and FizzBuzz instead of multiples of both.'),
  codeQ(T, 'st-c-triangle-type', 'pseudocode', 'What kind of triangle?', 'easy', 'Three sticks have lengths a, b and c. If they cannot form a triangle with positive area (the two shorter ones together are not longer than the longest), print Invalid. Otherwise print Equilateral if all three are equal, Isosceles if exactly two are equal, and Scalene if all differ.'),
  codeQ(T, 'st-c-sum-array', 'reading-a-problem', 'Sum of n numbers', 'easy', 'Print the sum of n integers. The sum can be far larger than a 32-bit integer.'),
  codeQ(T, 'st-c-count-evens', 'reading-a-problem', 'Count the even numbers', 'easy', 'How many of the n integers are even? Remember that negative numbers and 0 can be even too.'),
  codeQ(T, 'st-c-test-cases', 'reading-a-problem', 'Many test cases: multiply', 'easy', 'The input holds T test cases. Each is two integers a and b. For each test case print a × b on its own line.'),
  codeQ(T, 'st-c-row-sums', 'reading-a-problem', 'Row sums of a grid', 'easy', 'A grid has n rows and m columns of integers. Print the sum of each row.'),
  codeQ(T, 'st-c-a-plus-b', 'first-judged-problem', 'a + b, the big version', 'easy', 'Print a + b.'),
  codeQ(T, 'st-c-even-odd', 'first-judged-problem', 'Even or odd', 'easy', 'Print Even if n is even and Odd otherwise. n can be negative and very large.'),
  codeQ(T, 'st-c-max-of-three', 'first-judged-problem', 'Largest of three', 'easy', 'Print the largest of three integers.'),
  codeQ(T, 'st-c-sort-numbers', 'toolkit', 'Sort the numbers', 'easy', 'Print the n integers in increasing order. Use your language\'s sort.'),
  codeQ(T, 'st-c-distinct-count', 'toolkit', 'How many different values?', 'easy', 'Print how many different values appear among the n integers.'),
  codeQ(T, 'st-c-word-frequency', 'toolkit', 'Count the words', 'easy', 'Given n words, print each different word once, with how many times it appears, in dictionary order.'),
  codeQ(T, 'st-c-star-triangle', 'loops-and-patterns', 'Star triangle', 'easy', 'Print a triangle of n rows: row i has i stars (*).'),
  codeQ(T, 'st-c-pyramid', 'loops-and-patterns', 'Star pyramid', 'easy', 'Print a centred pyramid of n rows. Row i has n − i spaces and then 2i − 1 stars. Do not print spaces after the stars.'),
  codeQ(T, 'st-c-number-triangle', 'loops-and-patterns', 'Number triangle', 'easy', 'Print n rows. Row i lists the numbers 1, 2, …, i separated by single spaces.'),
  codeQ(T, 'st-c-floyd', 'loops-and-patterns', 'Floyd\'s triangle', 'easy', 'Print n rows of consecutive numbers starting from 1: row 1 has one number, row 2 has the next two, row 3 the next three, and so on.'),
  codeQ(T, 'st-c-diamond', 'loops-and-patterns', 'Diamond', 'easy', 'Print a diamond: the pyramid of n rows (row i has n − i spaces and 2i − 1 stars), followed by the same rows n − 1 down to 1. No spaces after the stars.'),
  codeQ(T, 'st-c-multiplication-table', 'loops-and-patterns', 'Multiplication table', 'easy', 'Print the multiplication table of n from 1 to 10, one line each, in the form n * i = product.'),
  codeQ(T, 'st-c-sum-1-to-n', 'how-to-practise', '1 + 2 + … + n, fast', 'easy', 'Answer q questions. Each gives a number n; answer with 1 + 2 + … + n.'),
  codeQ(T, 'st-c-pair-count', 'how-to-practise', 'Pairs with a given sum', 'medium', 'Count the pairs of positions i < j with a[i] + a[j] = k.'),
  codeQ(T, 'st-c-count-divisors', 'how-to-practise', 'Count the divisors', 'medium', 'How many positive integers divide n exactly?'),
]
