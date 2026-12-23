"""Strings — judged problems.

Inputs are one string per line. A line may hold spaces only where the
statement says so; such lines never start or end with a space unless the
problem is about spaces (word count, reverse words, string to integer).
"""
import random
import sys
import string
from lib import *  # noqa: F401,F403

T = 'strings'
sys.set_int_max_str_digits(0)
LOW = string.ascii_lowercase
PRINT = string.ascii_letters + string.digits + ' .,!?-_:;()@#'


def rs(n, alpha=LOW):
    return ''.join(random.choice(alpha) for _ in range(n))


def one(s):
    return f'{s}\n'


def two(a, b):
    return f'{a}\n{b}\n'


def first(s):
    return s.split('\n')[0].rstrip('\r')


def tok(s):
    return s.split()


def yn(b):
    return 'YES' if b else 'NO'


def text_line(n, alpha=PRINT):
    s = list(rs(n, alpha))
    if s[0] == ' ':
        s[0] = 'a'
    if s[-1] == ' ':
        s[-1] = 'z'
    return ''.join(s)


def pal_ish(n, alpha='ab'):
    half = rs((n + 1) // 2, alpha)
    s = half + half[::-1][n % 2:]
    if random.random() < 0.5:
        i = random.randrange(n)
        s = s[:i] + random.choice(alpha) + s[i + 1:]
    return s


LINE_SPEC = '<p>One line of at most 10<sup>5</sup> printable ASCII characters.</p>'
TOKEN_SPEC = '<p>One line with a string s of 1 to 10<sup>5</sup> lowercase English letters.</p>'
TWO_SPEC = '<p>Two lines, each a string of 1 to 10<sup>5</sup> lowercase English letters.</p>'


# ─────────────────────────── Characters ───────────────────────────


def sol_kinds(s):
    t = first(s)
    letters = sum(c.isascii() and c.isalpha() for c in t)
    digits = sum(c.isdigit() for c in t)
    spaces = t.count(' ')
    return f'{letters} {digits} {spaces} {len(t) - letters - digits - spaces}'


add('str-c-count-kinds', 'Count the kinds of characters', T, 'characters', 800, ['strings', 'implementation'],
    '<p>Read one line of text and count how many of its characters are letters (a–z, A–Z), digits (0–9), spaces, and anything else.</p>',
    LINE_SPEC, '<p>Print four integers: letters, digits, spaces, others.</p>', sol_kinds,
    [one('Hello, World 2026!'), one('a1 b2')],
    [one('x'), one('12345'), one('!!??'), one('A B C D')],
    lambda: one(text_line(random.randint(1, SIZE))), viz='str-codes')


def sol_toggle(s):
    return first(s).swapcase()


add('str-c-toggle-case', 'Toggle the case', T, 'characters', 800, ['strings'],
    '<p>Turn every lowercase letter into uppercase and every uppercase letter into lowercase. Other characters stay as they are.</p>',
    LINE_SPEC, '<p>Print the changed line.</p>', sol_toggle,
    [one('Hello World'), one('NexoraGuru 2026')],
    [one('a'), one('Z'), one('123 !?'), one('aBcDeF')],
    lambda: one(text_line(random.randint(1, SIZE))), viz='str-codes')


def sol_caesar(s):
    k_line, t = s.split('\n')[0], s.split('\n')[1]
    k = int(k_line) % 26
    out = []
    for c in t:
        if 'a' <= c <= 'z':
            out.append(chr((ord(c) - 97 + k) % 26 + 97))
        elif 'A' <= c <= 'Z':
            out.append(chr((ord(c) - 65 + k) % 26 + 65))
        else:
            out.append(c)
    return ''.join(out)


add('str-c-caesar', 'Caesar shift', T, 'characters', 900, ['strings', 'math'],
    '<p>Shift every letter k places forward in the alphabet, wrapping from z back to a. Uppercase stays uppercase, lowercase stays lowercase, and other characters do not change.</p><p>k can be very large.</p>',
    '<p>The first line holds k (0 ≤ k ≤ 10<sup>9</sup>). The second line holds the text: at most 10<sup>5</sup> printable ASCII characters.</p>',
    '<p>Print the shifted text.</p>', sol_caesar,
    [two(3, 'Hello, World'), two(1, 'xyz XYZ')],
    [two(0, 'abc'), two(26, 'Same text'), two(10**9, 'Big k!'), two(25, 'a')],
    lambda: two(random.randint(0, 10**9), text_line(random.randint(1, SIZE))), viz='str-caesar')


def title_num(t):
    n = 0
    for c in t:
        n = n * 26 + ord(c) - 64
    return n


def num_title(n):
    out = []
    while n:
        n -= 1
        out.append(chr(65 + n % 26))
        n //= 26
    return ''.join(reversed(out))


add('str-c-title-to-number', 'Spreadsheet column to number', T, 'characters', 1000, ['strings', 'math'],
    '<p>Spreadsheet columns are named A, B, …, Z, AA, AB, …, AZ, BA, … . Given a column name, print its number (A = 1, Z = 26, AA = 27).</p>',
    '<p>One line with 1 to 7 uppercase letters.</p>', '<p>Print the column number.</p>', lambda s: str(title_num(first(s))),
    [one('AB'), one('ZY')],
    [one('A'), one('Z'), one('AA'), one('ZZZZZZZ'), one('FXSHRXW')],
    lambda: one(rs(random.randint(1, 7), string.ascii_uppercase)), viz='str-codes')

add('str-c-number-to-title', 'Number to spreadsheet column', T, 'characters', 1200, ['strings', 'math'],
    '<p>The other way round: given a column number n, print its spreadsheet name (1 → A, 26 → Z, 27 → AA, 28 → AB).</p><p>Careful: there is no letter for zero.</p>',
    '<p>One line with n (1 ≤ n ≤ 2<sup>31</sup> − 1).</p>', '<p>Print the column name.</p>', lambda s: num_title(int(first(s))),
    [one(28), one(701)],
    [one(1), one(26), one(27), one(52), one(702), one(2**31 - 1)],
    lambda: one(random.randint(1, 2**31 - 1)), viz='str-codes')


# ─────────────────────────── Builders ───────────────────────────


add('str-c-reverse', 'Reverse a string', T, 'builders', 800, ['strings', 'two-pointers'],
    '<p>Print s backwards. In languages where strings cannot change, copy it into a character array first and swap from both ends.</p>',
    TOKEN_SPEC, '<p>Print the reversed string.</p>', lambda s: first(s)[::-1],
    [one('hello'), one('abcd')],
    [one('a'), one('ab'), one('racecar'), one(rs(LARGE))],
    lambda: one(rs(random.randint(1, SIZE))), viz='str-reverse')


def sol_remove(s):
    a, c = s.split('\n')[0], s.split('\n')[1]
    return a.replace(c, '')


def gen_remove():
    t = rs(random.randint(2, SIZE), 'abcd')
    c = random.choice('abcd')
    if set(t) == {c}:
        t += 'e'
    return two(t, c)


add('str-c-remove-char', 'Remove a character', T, 'builders', 800, ['strings'],
    '<p>Remove every occurrence of the character c from s and print what is left. Build the answer with a string builder (or a write index), not by deleting one character at a time.</p>',
    '<p>The first line holds s (1 to 10<sup>5</sup> lowercase letters). The second line holds one lowercase letter c. At least one character of s is not c.</p>',
    '<p>Print s without any c.</p>', sol_remove,
    [two('banana', 'a'), two('mississippi', 's')],
    [two('ab', 'a'), two('xyz', 'q'), two('a' * 50000 + 'b', 'a'), two('abcabc', 'c')],
    gen_remove, large=lambda: two('ab' * 50000, 'a'), viz='str-builder')


def sol_urlify(s):
    return first(s).replace(' ', '%20')


add('str-c-urlify', 'Replace spaces with %20', T, 'builders', 800, ['strings'],
    '<p>Web addresses cannot hold spaces, so each space is written as <code>%20</code>. Replace every space in the line with <code>%20</code>.</p>',
    '<p>One line of at most 10<sup>5</sup> printable ASCII characters. It does not start or end with a space.</p>',
    '<p>Print the changed line.</p>', sol_urlify,
    [one('Mr John Smith'), one('a  b')],
    [one('nospaces'), one('x y'), one('a' + ' ' * 1000 + 'b')],
    lambda: one(text_line(random.randint(1, SIZE), LOW + '   ')), viz='str-builder')


def sol_interleave(s):
    a, b = s.split('\n')[0], s.split('\n')[1]
    out = []
    for i in range(max(len(a), len(b))):
        if i < len(a):
            out.append(a[i])
        if i < len(b):
            out.append(b[i])
    return ''.join(out)


add('str-c-interleave', 'Merge two strings alternately', T, 'builders', 800, ['strings'],
    '<p>Write the first letter of a, then the first of b, then the second of a, the second of b, and so on. When one string runs out, write the rest of the other.</p>',
    TWO_SPEC, '<p>Print the merged string.</p>', sol_interleave,
    [two('abc', 'pqr'), two('ab', 'pqrs')],
    [two('a', 'b'), two('abcd', 'x'), two('x', 'abcd')],
    lambda: two(rs(random.randint(1, SIZE)), rs(random.randint(1, SIZE))), viz='str-builder')


# ─────────────────────────── Palindromes ───────────────────────────


add('str-c-is-palindrome', 'Is it a palindrome?', T, 'palindromes', 800, ['strings', 'two-pointers'],
    '<p>A palindrome reads the same forwards and backwards. Print YES if s is one, otherwise NO.</p>',
    TOKEN_SPEC, '<p>Print YES or NO.</p>', lambda s: yn(first(s) == first(s)[::-1]),
    [one('racecar'), one('abca')],
    [one('a'), one('ab'), one('aa'), one('abba'), one('a' * 99999 + 'b')],
    lambda: one(pal_ish(random.randint(1, SIZE))), viz='str-palindrome')


def clean(t):
    return [c.lower() for c in t if c.isascii() and c.isalnum()]


add('str-c-valid-palindrome', 'Palindrome, ignoring the rest', T, 'palindromes', 900, ['strings', 'two-pointers'],
    '<p>Keep only the letters and digits of the line, and treat uppercase and lowercase as the same. Is what is left a palindrome? A line with no letters or digits counts as a palindrome.</p>',
    LINE_SPEC, '<p>Print YES or NO.</p>', lambda s: yn(clean(first(s)) == clean(first(s))[::-1]),
    [one('A man, a plan, a canal: Panama'), one('race a car')],
    [one('.,'), one('0P'), one('Ab, ba!'), one('No lemon, no melon')],
    lambda: one(random.choice([text_line(random.randint(1, SIZE)), ''.join(c + (random.choice(' ,.!') if random.random() < 0.3 else '') for c in pal_ish(random.randint(1, 400), 'aAbB1')).strip() or 'x'])),
    viz='str-valid-palindrome')


def pal_one_delete(t):
    i, j = 0, len(t) - 1
    while i < j and t[i] == t[j]:
        i, j = i + 1, j - 1
    if i >= j:
        return True
    a, b = t[i + 1:j + 1], t[i:j]
    return a == a[::-1] or b == b[::-1]


add('str-c-one-delete', 'Palindrome after one deletion', T, 'palindromes', 1300, ['strings', 'two-pointers', 'greedy'],
    '<p>Can s become a palindrome by deleting at most one character? Print YES or NO.</p>',
    TOKEN_SPEC, '<p>Print YES or NO.</p>', lambda s: yn(pal_one_delete(first(s))),
    [one('abca'), one('abc')],
    [one('a'), one('ab'), one('deeee'), one('eeeed'), one('abcdba'), one('cbbcc')],
    lambda: one(pal_ish(random.randint(1, SIZE), 'abc')), viz='str-palindrome')


def longest_pal(t):
    n = len(t)
    best_l, best_len = 0, 1
    for c in range(n):
        for lo, hi in ((c, c), (c, c + 1)):
            while lo >= 0 and hi < n and t[lo] == t[hi]:
                lo, hi = lo - 1, hi + 1
            ln = hi - lo - 1
            if ln > best_len or (ln == best_len and lo + 1 < best_l):
                best_l, best_len = lo + 1, ln
    return t[best_l:best_l + best_len]


add('str-c-longest-palindrome', 'Longest palindromic substring', T, 'palindromes', 1500, ['strings', 'two-pointers'],
    '<p>Find the longest substring of s that is a palindrome. If several have the same longest length, print the one that starts first.</p>',
    '<p>One line with a string s of 1 to 3000 lowercase English letters.</p>', '<p>Print the substring.</p>', lambda s: longest_pal(first(s)),
    [one('babad'), one('cbbd')],
    [one('a'), one('ab'), one('aaaa'), one('abacdfgdcaba'), one('forgeeksskeegfor')],
    lambda: one(pal_ish(random.randint(1, SIZE), 'ab') if random.random() < 0.5 else rs(random.randint(1, SIZE), 'abc')),
    large=lambda: one('a' * 3000), viz='str-expand-center')


def count_pal(t):
    n, total = len(t), 0
    for c in range(n):
        for lo, hi in ((c, c), (c, c + 1)):
            while lo >= 0 and hi < n and t[lo] == t[hi]:
                total += 1
                lo, hi = lo - 1, hi + 1
    return total


add('str-c-count-palindromes', 'Count palindromic substrings', T, 'palindromes', 1500, ['strings', 'two-pointers'],
    '<p>How many substrings of s are palindromes? Substrings at different positions count separately, even if they are equal.</p>',
    '<p>One line with a string s of 1 to 3000 lowercase English letters.</p>', '<p>Print the count.</p>', lambda s: str(count_pal(first(s))),
    [one('abc'), one('aaa')],
    [one('a'), one('ab'), one('abba'), one('racecar')],
    lambda: one(rs(random.randint(1, SIZE), 'ab')), large=lambda: one('a' * 3000), viz='str-expand-center')


def min_changes(t):
    return sum(t[i] != t[-1 - i] for i in range(len(t) // 2))


add('str-c-min-changes', 'Fewest changes to a palindrome', T, 'palindromes', 900, ['strings', 'two-pointers', 'greedy'],
    '<p>In one change you may replace any character of s with any other letter. What is the fewest number of changes that make s a palindrome?</p>',
    TOKEN_SPEC, '<p>Print the number.</p>', lambda s: str(min_changes(first(s))),
    [one('abcd'), one('abcba')],
    [one('a'), one('ab'), one('abca'), one(rs(LARGE))],
    lambda: one(pal_ish(random.randint(1, SIZE), 'abc')), viz='str-palindrome')


# ─────────────────────────── Frequency and anagrams ───────────────────────────


def sol_freq(s):
    t = first(s)
    return '\n'.join(f'{c} {t.count(c)}' for c in LOW if c in t)


add('str-c-char-freq', 'Letter frequencies', T, 'frequency', 800, ['strings', 'counting'],
    '<p>For every letter that appears in s, print the letter and how many times it appears, in alphabetical order.</p>',
    TOKEN_SPEC, '<p>One line per letter that appears: the letter, a space, its count.</p>', sol_freq,
    [one('banana'), one('zebra')],
    [one('a'), one(LOW), one('z' * 1000)],
    lambda: one(rs(random.randint(1, SIZE), LOW[:random.randint(1, 26)])), viz='str-freq')


def counts(t):
    c = [0] * 26
    for ch in t:
        c[ord(ch) - 97] += 1
    return c


def gen_anagram():
    a = rs(random.randint(1, SIZE), 'abcde')
    b = list(a)
    random.shuffle(b)
    if random.random() < 0.5:
        b[random.randrange(len(b))] = random.choice('abcdef')
    return two(a, ''.join(b))


add('str-c-anagram', 'Are they anagrams?', T, 'frequency', 800, ['strings', 'counting'],
    '<p>Two strings are anagrams when one is a rearrangement of the other, like <code>listen</code> and <code>silent</code>. Print YES if a and b are anagrams, otherwise NO.</p>',
    TWO_SPEC, '<p>Print YES or NO.</p>', lambda s: yn(counts(tok(s)[0]) == counts(tok(s)[1])),
    [two('listen', 'silent'), two('rat', 'car')],
    [two('a', 'a'), two('a', 'b'), two('ab', 'abb'), two('aabb', 'abab')],
    gen_anagram, viz='str-anagram')


def first_unique(t):
    c = counts(t)
    for i, ch in enumerate(t):
        if c[ord(ch) - 97] == 1:
            return i
    return -1


add('str-c-first-unique', 'First unique character', T, 'frequency', 900, ['strings', 'counting'],
    '<p>Print the index (starting at 0) of the first character of s that appears exactly once, or -1 if every character repeats.</p>',
    TOKEN_SPEC, '<p>Print one integer.</p>', lambda s: str(first_unique(first(s))),
    [one('leetcode'), one('aabb')],
    [one('a'), one('aa'), one('abcabd'), one('z' * 50000 + 'y')],
    lambda: one(rs(random.randint(1, SIZE), LOW[:random.randint(2, 26)])), viz='str-first-unique')


def sol_groups(s):
    w = tok(s)[1:]
    return str(len({''.join(sorted(x)) for x in w}))


def gen_groups():
    base = [rs(random.randint(1, 6), 'abcd') for _ in range(random.randint(1, 30))]
    words = []
    for _ in range(random.randint(1, 300)):
        x = list(random.choice(base))
        random.shuffle(x)
        words.append(''.join(x))
    return f'{len(words)}\n' + ' '.join(words) + '\n'


add('str-c-group-anagrams', 'Count anagram groups', T, 'frequency', 1200, ['strings', 'hashing', 'sorting'],
    '<p>Put the words into groups so that two words share a group exactly when they are anagrams of each other. How many groups are there?</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>4</sup>). The second line holds n words of 1 to 10 lowercase letters each.</p>',
    '<p>Print the number of groups.</p>', sol_groups,
    ['6\neat tea tan ate nat bat\n', '3\na b a\n'],
    ['1\nabc\n', '4\nab ba ab ba\n', '3\nabc abd abe\n'],
    gen_groups, viz='str-anagram')


def can_build(note, mag):
    a, b = counts(note), counts(mag)
    return all(x <= y for x, y in zip(a, b))


add('str-c-ransom-note', 'Ransom note', T, 'frequency', 900, ['strings', 'counting'],
    '<p>Can the note be written by cutting letters out of the magazine? Each letter of the magazine can be used once. Print YES or NO.</p>',
    '<p>The first line holds the note, the second the magazine: each 1 to 10<sup>5</sup> lowercase letters.</p>',
    '<p>Print YES or NO.</p>', lambda s: yn(can_build(tok(s)[0], tok(s)[1])),
    [two('aa', 'aab'), two('aa', 'ab')],
    [two('a', 'a'), two('abc', 'cba'), two('z', 'aaaa')],
    lambda: two(rs(random.randint(1, 60), 'abcd'), rs(random.randint(1, SIZE), 'abcde')), viz='str-freq')


def anagram_del(a, b):
    return sum(abs(x - y) for x, y in zip(counts(a), counts(b)))


add('str-c-anagram-deletions', 'Deletions to make anagrams', T, 'frequency', 1000, ['strings', 'counting'],
    '<p>Delete as few characters as possible, from either string, so that the two strings become anagrams. Print how many you delete in total.</p>',
    TWO_SPEC, '<p>Print one integer.</p>', lambda s: str(anagram_del(tok(s)[0], tok(s)[1])),
    [two('cde', 'abc'), two('abc', 'cab')],
    [two('a', 'b'), two('aaaa', 'a'), two(LOW, 'z')],
    lambda: two(rs(random.randint(1, SIZE), 'abcdef'), rs(random.randint(1, SIZE), 'abcdef')), viz='str-anagram')


def most_frequent(t):
    c = counts(t)
    m = max(c)
    return f'{chr(97 + c.index(m))} {m}'


add('str-c-most-frequent', 'Most frequent letter', T, 'frequency', 800, ['strings', 'counting'],
    '<p>Print the letter that appears most often in s and how many times. If several letters tie, print the one that comes first in the alphabet.</p>',
    TOKEN_SPEC, '<p>Print the letter and its count, separated by a space.</p>', lambda s: most_frequent(first(s)),
    [one('mississippi'), one('abab')],
    [one('z'), one('zzza'), one(LOW)],
    lambda: one(rs(random.randint(1, SIZE), LOW[:random.randint(1, 26)])), viz='str-freq')


# ─────────────────────────── Parsing ───────────────────────────


def word_line(n_words, max_gap=3, edges=True):
    words = [rs(random.randint(1, 8), LOW + string.digits) for _ in range(n_words)]
    gap = lambda: ' ' * random.randint(1, max_gap)  # noqa: E731
    s = ''.join(w + gap() for w in words[:-1]) + words[-1]
    if edges:
        s = ' ' * random.randint(0, 3) + s + ' ' * random.randint(0, 3)
    return s


add('str-c-word-count', 'Count the words', T, 'parsing', 800, ['strings', 'parsing'],
    '<p>Words are separated by one or more spaces, and the line may start or end with spaces. How many words does it hold?</p>',
    '<p>One line of at most 10<sup>5</sup> characters: lowercase letters, digits and spaces, with at least one letter or digit.</p>',
    '<p>Print the number of words.</p>', lambda s: str(len(first(s).split())),
    [one('the quick  brown fox'), one('   hello   ')],
    [one('a'), one('a b c d e'), one('  x  y  ')],
    lambda: one(word_line(random.randint(1, 120))), viz='str-tokenize')


def atoi(t):
    i, n = 0, len(t)
    while i < n and t[i] == ' ':
        i += 1
    sign = 1
    if i < n and t[i] in '+-':
        sign = -1 if t[i] == '-' else 1
        i += 1
    v = 0
    while i < n and t[i].isdigit():
        v = v * 10 + int(t[i])
        if v > 2**31:
            v = 2**31
        i += 1
    return max(-2**31, min(2**31 - 1, sign * v))


def gen_atoi():
    lead = ' ' * random.randint(0, 3)
    sign = random.choice(['', '', '-', '+'])
    digits = ''.join(random.choice(string.digits) for _ in range(random.randint(0, 14)))
    if random.random() < 0.3:
        digits = '0' * random.randint(1, 5) + digits
    tail = random.choice(['', ' words', 'abc', '.5', ' 42', '-7'])
    s = lead + sign + digits + tail
    return one(s if s.strip() else '0')


add('str-c-atoi', 'String to integer', T, 'parsing', 1300, ['strings', 'parsing'],
    '<p>Turn the start of the line into a 32-bit integer, the way C’s <code>atoi</code> does with a safety limit:</p><ol><li>Skip leading spaces.</li><li>Read one optional <code>+</code> or <code>-</code>.</li><li>Read digits until the first non-digit; ignore the rest of the line.</li><li>No digits read: the answer is 0.</li><li>Clamp the result to [−2<sup>31</sup>, 2<sup>31</sup> − 1].</li></ol>',
    '<p>One line of at most 200 printable ASCII characters, with at least one character that is not a space.</p>',
    '<p>Print the integer.</p>', lambda s: str(atoi(first(s))),
    [one('   -42abc'), one('4193 with words')],
    [one('words 987'), one('-91283472332'), one('2147483648'), one('+-12'), one('00000123'), one('-2147483648'), one('+')],
    gen_atoi, n_rand=10, viz='str-atoi')


add('str-c-reverse-words', 'Reverse the words', T, 'parsing', 1000, ['strings', 'parsing'],
    '<p>Print the words of the line in reverse order, separated by exactly one space, with no spaces at the start or end.</p>',
    '<p>One line of at most 10<sup>5</sup> characters: lowercase letters, digits and spaces, with at least one word.</p>',
    '<p>Print the words in reverse order.</p>', lambda s: ' '.join(reversed(first(s).split())),
    [one('the sky is blue'), one('  hello   world  ')],
    [one('a'), one('a b'), one('   x   ')],
    lambda: one(word_line(random.randint(1, 200))), viz='str-reverse-words')


def bin_str(n):
    return bin(n)[2:]


add('str-c-add-binary', 'Add two binary numbers', T, 'parsing', 1000, ['strings', 'math'],
    '<p>a and b are binary numbers written as strings. Print their sum in binary. The numbers can be far longer than 64 bits, so add them digit by digit from the right, with a carry.</p>',
    '<p>Two lines, each a binary number of 1 to 10<sup>4</sup> digits with no leading zeros (except the number 0 itself).</p>',
    '<p>Print the sum in binary, with no leading zeros.</p>', lambda s: bin_str(int(tok(s)[0], 2) + int(tok(s)[1], 2)),
    [two('11', '1'), two('1010', '1011')],
    [two('0', '0'), two('0', '1'), two('1' * 3000, '1'), two('1', '1' * 3000)],
    lambda: two(bin_str(random.getrandbits(random.randint(1, 2000)) | 1), bin_str(random.getrandbits(random.randint(1, 2000)))),
    viz='str-add')


def rand_dec(d):
    return str(random.randint(1, 9)) + ''.join(random.choice(string.digits) for _ in range(d - 1))


add('str-c-add-strings', 'Add two big numbers', T, 'parsing', 1000, ['strings', 'math'],
    '<p>a and b are non-negative integers written as strings, too long for any built-in type. Print a + b. Do not convert the whole number at once: add digit by digit, as on paper.</p>',
    '<p>Two lines, each a non-negative integer of 1 to 10<sup>4</sup> digits with no leading zeros (except 0 itself).</p>',
    '<p>Print the sum.</p>', lambda s: str(int(tok(s)[0]) + int(tok(s)[1])),
    [two('11', '123'), two('456', '77')],
    [two('0', '0'), two('9' * 5000, '1'), two('1', '9' * 5000)],
    lambda: two(rand_dec(random.randint(1, 3000)), rand_dec(random.randint(1, 3000))), viz='str-add')


def sum_numbers(t):
    total, cur, inside = 0, 0, False
    for c in t:
        if c.isdigit():
            cur, inside = cur * 10 + int(c), True
        else:
            total, cur, inside = total + cur, 0, False
    return total + cur


def gen_sum_numbers():
    parts = []
    letters = random.random() < 0.5
    for _ in range(random.randint(1, 200)):
        parts.append(rs(random.randint(1, 5)) if letters else ''.join(random.choice(string.digits) for _ in range(random.randint(1, 9))))
        letters = not letters
    return one(''.join(parts))


add('str-c-sum-numbers', 'Sum of the numbers in a text', T, 'parsing', 900, ['strings', 'parsing'],
    '<p>The string mixes lowercase letters and digits. Every maximal run of digits is one number (leading zeros allowed, so <code>007</code> is 7). Print the sum of all these numbers.</p>',
    '<p>One line of 1 to 10<sup>5</sup> lowercase letters and digits. No run of digits is longer than 9.</p>',
    '<p>Print the sum (it fits in a 64-bit integer).</p>', lambda s: str(sum_numbers(first(s))),
    [one('ab12cd3e45'), one('a007b')],
    [one('abc'), one('123456789'), one('1a1a1a1'), one('0x0y0')],
    gen_sum_numbers, viz='str-tokenize')


# ─────────────────────────── Comparing and sorting ───────────────────────────


def gen_compare():
    a = rs(random.randint(1, 30), 'abc')
    r = random.random()
    if r < 0.25:
        b = a
    elif r < 0.5:
        b = a[:random.randint(0, len(a))] or 'a'
    elif r < 0.75:
        b = a + rs(random.randint(1, 3), 'abc')
    else:
        b = rs(random.randint(1, 30), 'abc')
    return two(a, b)


def cmp_str(a, b):
    return '<' if a < b else '=' if a == b else '>'


add('str-c-compare', 'Compare two strings', T, 'comparing', 800, ['strings'],
    '<p>Compare a and b in dictionary (lexicographic) order, the way <code>strcmp</code> does: find the first position where they differ; the smaller letter wins. If one string runs out first, it is the smaller. Print <code>&lt;</code>, <code>=</code> or <code>&gt;</code>.</p>',
    TWO_SPEC, '<p>Print one character.</p>', lambda s: cmp_str(tok(s)[0], tok(s)[1]),
    [two('apple', 'apply'), two('car', 'card')],
    [two('a', 'a'), two('b', 'a'), two('abc', 'ab'), two('z', 'aaaa')],
    gen_compare, viz='str-compare')


def lcp(words):
    p = words[0]
    for w in words[1:]:
        i = 0
        while i < min(len(p), len(w)) and p[i] == w[i]:
            i += 1
        p = p[:i]
    return p or '-'


def gen_lcp():
    pre = rs(random.randint(0, 8), 'ab')
    n = random.randint(1, 200)
    return f'{n}\n' + ' '.join(pre + rs(random.randint(0, 5), 'abc') or 'a' for _ in range(n)) + '\n'


add('str-c-lcp', 'Longest common prefix', T, 'comparing', 900, ['strings'],
    '<p>Print the longest string that every word starts with. If there is none, print <code>-</code>.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>4</sup>). The second line holds n words of 1 to 100 lowercase letters each.</p>',
    '<p>Print the common prefix, or <code>-</code>.</p>', lambda s: lcp(tok(s)[1:]),
    ['3\nflower flow flight\n', '3\ndog racecar car\n'],
    ['1\nalone\n', '2\nsame same\n', '2\nab a\n', '3\nabc abd b\n'],
    gen_lcp, viz='str-lcp')


add('str-c-sort-chars', 'Sort the letters', T, 'comparing', 800, ['strings', 'sorting', 'counting'],
    '<p>Print the letters of s in alphabetical order. With only 26 possible letters, counting them beats a comparison sort: O(n) instead of O(n log n).</p>',
    TOKEN_SPEC, '<p>Print the sorted string.</p>', lambda s: ''.join(sorted(first(s))),
    [one('banana'), one('zebra')],
    [one('a'), one('cba'), one(rs(LARGE))],
    lambda: one(rs(random.randint(1, SIZE))), viz='str-freq')


def sol_sort_words(s):
    return ' '.join(sorted(tok(s)[1:], key=lambda w: (len(w), w)))


add('str-c-sort-words', 'Sort words by length', T, 'comparing', 900, ['strings', 'sorting'],
    '<p>Sort the words by length, shortest first. Words of the same length go in dictionary order.</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>4</sup>). The second line holds n words of 1 to 20 lowercase letters each.</p>',
    '<p>Print the sorted words, separated by spaces.</p>', sol_sort_words,
    ['5\nbanana kiwi apple fig date\n', '3\nb a ab\n'],
    ['1\nword\n', '3\ncc bb aa\n', '4\naaa aa a aa\n'],
    lambda: (lambda w: f'{len(w)}\n' + ' '.join(w) + '\n')([rs(random.randint(1, 6), 'abc') for _ in range(random.randint(1, 300))]),
    viz='str-compare')


def largest_number(nums):
    from functools import cmp_to_key
    s = sorted(map(str, nums), key=cmp_to_key(lambda a, b: -1 if a + b > b + a else 1 if a + b < b + a else 0))
    r = ''.join(s)
    return '0' if r[0] == '0' else r


add('str-c-largest-number', 'Largest number from pieces', T, 'comparing', 1500, ['strings', 'sorting', 'greedy'],
    '<p>Arrange the numbers side by side so that the digits read as the largest possible number. Print that number (with no extra leading zeros: if it is all zeros, print 0).</p>',
    '<p>The first line holds n (1 ≤ n ≤ 10<sup>4</sup>). The second line holds n integers between 0 and 10<sup>9</sup>.</p>',
    '<p>Print the largest number.</p>', lambda s: largest_number(ints(s)[1:]),
    ['5\n3 30 34 5 9\n', '2\n10 2\n'],
    ['1\n0\n', '3\n0 0 0\n', '2\n121 12\n', '2\n12 121\n', '3\n8 89 898\n'],
    lambda: (lambda a: f'{len(a)}\n{fmt(a)}\n')([random.choice([random.randint(0, 99), random.randint(0, 10**9)]) for _ in range(random.randint(1, 300))]),
    viz='str-compare')


def version_cmp(a, b):
    x = [int(p) for p in a.split('.')]
    y = [int(p) for p in b.split('.')]
    n = max(len(x), len(y))
    x += [0] * (n - len(x))
    y += [0] * (n - len(y))
    return '-1' if x < y else '0' if x == y else '1'


def rand_version():
    return '.'.join(str(random.randint(0, 3)).zfill(random.randint(1, 3)) for _ in range(random.randint(1, 4)))


add('str-c-version-compare', 'Compare version numbers', T, 'comparing', 1100, ['strings', 'parsing'],
    '<p>A version number is parts separated by dots, like <code>1.2.10</code>. Compare part by part as integers (so <code>01</code> equals <code>1</code>, and <code>1.10</code> is newer than <code>1.9</code>). A missing part counts as 0. Print -1 if a is older, 1 if a is newer, 0 if they are the same.</p>',
    '<p>Two lines, each a version: 1 to 100 parts of 1 to 9 digits, separated by single dots.</p>',
    '<p>Print -1, 0 or 1.</p>', lambda s: version_cmp(tok(s)[0], tok(s)[1]),
    [two('1.01', '1.001'), two('1.10', '1.9')],
    [two('1', '1.0.0'), two('0.1', '1.1'), two('1.0.1', '1'), two('7.5.2.4', '7.5.3')],
    lambda: two(rand_version(), rand_version()), viz='str-compare')


# ─────────────────────────── Classic problems ───────────────────────────


def rle(t):
    out, i = [], 0
    while i < len(t):
        j = i
        while j < len(t) and t[j] == t[i]:
            j += 1
        out.append(f'{t[i]}{j - i}')
        i = j
    return ''.join(out)


add('str-c-rle', 'Run-length encoding', T, 'classic', 800, ['strings', 'implementation'],
    '<p>Compress s by writing each run of equal letters as the letter followed by the length of the run: <code>aaabcc</code> becomes <code>a3b1c2</code>.</p>',
    TOKEN_SPEC, '<p>Print the encoding.</p>', lambda s: rle(first(s)),
    [one('aaabcc'), one('abc')],
    [one('a'), one('a' * 100000), one('abababab')],
    lambda: one(''.join(random.choice('abc') * random.randint(1, 12) for _ in range(random.randint(1, 150)))), viz='str-rle')


def gen_rotation():
    a = rs(random.randint(1, SIZE), 'ab')
    k = random.randrange(len(a))
    b = a[k:] + a[:k]
    if random.random() < 0.4:
        i = random.randrange(len(b))
        b = b[:i] + ('a' if b[i] == 'b' else 'b') + b[i + 1:]
    return two(a, b)


add('str-c-rotation', 'Is it a rotation?', T, 'classic', 1000, ['strings'],
    '<p>A rotation moves some letters from the front of a string to its back: <code>waterbottle</code> → <code>erbottlewat</code>. Is b a rotation of a? Print YES or NO.</p>',
    '<p>Two lines, a and b, each 1 to 2000 lowercase letters, of the same length.</p>',
    '<p>Print YES or NO.</p>', lambda s: yn(tok(s)[1] in tok(s)[0] * 2),
    [two('waterbottle', 'erbottlewat'), two('abcd', 'acbd')],
    [two('a', 'a'), two('ab', 'ba'), two('aab', 'aba'), two('aab', 'abb')],
    gen_rotation, viz='str-rotation')


def isomorphic(a, b):
    f, g = {}, {}
    for x, y in zip(a, b):
        if f.setdefault(x, y) != y or g.setdefault(y, x) != x:
            return False
    return True


def gen_iso():
    a = rs(random.randint(1, SIZE), 'abcd')
    perm = list('wxyz')
    random.shuffle(perm)
    b = ''.join(perm['abcd'.index(c)] for c in a)
    if random.random() < 0.5:
        i = random.randrange(len(b))
        b = b[:i] + random.choice('wxyz') + b[i + 1:]
    return two(a, b)


add('str-c-isomorphic', 'Isomorphic strings', T, 'classic', 1100, ['strings', 'hashing'],
    '<p>a and b are isomorphic if you can rename letters to turn a into b: every copy of a letter gets the same new letter, and two different letters never get the same one. <code>egg</code> and <code>add</code> are isomorphic; <code>foo</code> and <code>bar</code> are not. Print YES or NO.</p>',
    '<p>Two lines, a and b, of equal length: 1 to 10<sup>5</sup> lowercase letters each.</p>',
    '<p>Print YES or NO.</p>', lambda s: yn(isomorphic(tok(s)[0], tok(s)[1])),
    [two('egg', 'add'), two('foo', 'bar')],
    [two('a', 'b'), two('ab', 'aa'), two('aa', 'ab'), two('paper', 'title'), two('badc', 'baba')],
    gen_iso, viz='str-isomorphic')

ROMAN = [(1000, 'M'), (900, 'CM'), (500, 'D'), (400, 'CD'), (100, 'C'), (90, 'XC'), (50, 'L'), (40, 'XL'), (10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')]


def to_roman(n):
    out = []
    for v, r in ROMAN:
        while n >= v:
            out.append(r)
            n -= v
    return ''.join(out)


def from_roman(t):
    val = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}
    total = 0
    for i, c in enumerate(t):
        if i + 1 < len(t) and val[c] < val[t[i + 1]]:
            total -= val[c]
        else:
            total += val[c]
    return total


add('str-c-roman-to-int', 'Roman numeral to number', T, 'classic', 1000, ['strings', 'parsing'],
    '<p>Read a Roman numeral and print its value. I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000; a smaller symbol written before a larger one is subtracted (IV = 4, XC = 90, CM = 900).</p>',
    '<p>One line with a valid Roman numeral for a number from 1 to 3999.</p>', '<p>Print the number.</p>',
    lambda s: str(from_roman(first(s))),
    [one('MCMXCIV'), one('LVIII')],
    [one('I'), one('IV'), one('IX'), one('MMMCMXCIX'), one('XLIX')],
    lambda: one(to_roman(random.randint(1, 3999))), n_rand=10, viz='str-roman')

add('str-c-int-to-roman', 'Number to Roman numeral', T, 'classic', 1000, ['strings', 'greedy'],
    '<p>Write n as a Roman numeral, always using the subtractive pairs IV, IX, XL, XC, CD and CM where they apply.</p>',
    '<p>One line with n (1 ≤ n ≤ 3999).</p>', '<p>Print the numeral.</p>', lambda s: to_roman(int(first(s))),
    [one(1994), one(58)],
    [one(1), one(4), one(9), one(3999), one(444), one(2026)],
    lambda: one(random.randint(1, 3999)), n_rand=10, viz='str-roman')


def gen_find():
    t = rs(random.randint(1, 2000), 'ab')
    if random.random() < 0.6:
        i = random.randrange(len(t))
        p = t[i:i + random.randint(1, 12)]
    else:
        p = rs(random.randint(1, 12), 'ab')
    return two(t, p)


add('str-c-find', 'Find a word in a text', T, 'classic', 900, ['strings'],
    '<p>Print the index (starting at 0) where pattern p first appears inside text t, or -1 if it never does. Try every start position and compare; faster methods come in the String algorithms chapter.</p>',
    '<p>The first line holds t, the second p: each 1 to 5000 lowercase letters.</p>',
    '<p>Print one integer.</p>', lambda s: str(tok(s)[0].find(tok(s)[1])),
    [two('sadbutsad', 'sad'), two('hello', 'll')],
    [two('a', 'a'), two('a', 'b'), two('ab', 'abc'), two('aaaaab', 'aab'), two('a' * 4999 + 'b', 'a' * 50 + 'b')],
    gen_find, viz='str-find')
