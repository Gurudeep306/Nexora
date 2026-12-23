import type { Page } from '../../../types'

/* Bit manipulation, lesson format 2 (docs/dsa/LESSON-FORMAT.md), lessons 1–4. */

/* ───────────────────────── 1. Binary and two's complement ───────────────────────── */

export const binary: Page = {
  id: 'binary',
  title: 'Binary and two’s complement',
  summary: 'Every int is a row of bits. Places double from right to left, and the top bit of a signed int counts as negative.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Your computer stores 77 as eight switches: off, on, off, off, on, on, off, on. Each switch is a **bit**. Once you can read that row, a whole family of tricks opens up that are faster than any loop.',
    },
    {
      t: 'viz',
      algo: 'bit-place-value',
      caption: 'Take the biggest place that fits, write 1, carry on with what is left.',
      ask: [{ at: 'zero', nth: 3, q: 'bit-q-ask-place' }],
    },
    {
      t: 'md',
      md: 'In **binary** each place is worth twice the one to its right: 1, 2, 4, 8, … A number is the sum of the places holding a 1, so 77 = 64 + 8 + 4 + 1 = 1001101. Bit i is worth 2^i, counting from 0 at the right. A number below 2^k needs at most k bits.',
    },
    {
      t: 'idea',
      md: '**Bit i is worth 2^i. In a signed int, the top bit is worth −2^(w−1) instead.**',
      points: ['Binary to decimal: add the places that hold 1', 'Decimal to binary: take the biggest place that fits, repeat', 'To store −x: write x, flip every bit, add 1'],
    },
    {
      t: 'viz',
      algo: 'bit-twos',
      caption: '−6 in a byte: write 6, flip every bit, add 1.',
      ask: [{ at: 'flip', nth: 1, q: 'bit-q-ask-twos' }],
    },
    {
      t: 'md',
      md: 'Negative numbers use **two’s complement**: in a w-bit int the top bit is worth −2^(w−1). So in a byte, 11111111 is −128 + 127 = −1, and 10000000 is −128. Flipping every bit of x gives −x − 1, which is why “flip, then add 1” negates. One adder works for both signs.',
    },
    {
      t: 'code',
      title: 'Read and write the bits of an int',
      code: {
        cpp: `// bit i of x (0 = rightmost)
int bit(int x, int i) { return (x >> i) & 1; }

// all 32 bits, most significant first
string bits32(int x) {
    return bitset<32>((unsigned)x).to_string();   // same bits, read unsigned
}

int bitLength(unsigned long long n) {             // digits in binary
    int len = 0;
    while (n) { n >>= 1; len++; }
    return len;
}`,
        java: `// bit i of x (0 = rightmost)
static int bit(int x, int i) { return (x >> i) & 1; }

// all 32 bits, most significant first
static String bits32(int x) {
    String b = Integer.toBinaryString(x);         // two's complement bits
    return "0".repeat(32 - b.length()) + b;
}

static int bitLength(long n) {
    return 64 - Long.numberOfLeadingZeros(n);
}`,
        python: `# bit i of x (0 = rightmost)
def bit(x, i):
    return (x >> i) & 1

# all 32 bits; Python ints have no width, so mask first
def bits32(x):
    return format(x & 0xFFFFFFFF, '032b')

def bit_length(n):
    return n.bit_length()`,
        js: `// bit i of x (0 = rightmost)
const bit = (x, i) => (x >> i) & 1;

// all 32 bits: >>> 0 reads them as unsigned
const bits32 = (x) => (x >>> 0).toString(2).padStart(32, '0');

// for big values use BigInt: n.toString(2).length
const bitLength = (n) => (n === 0 ? 0 : 32 - Math.clz32(n));`,
        c: `/* bit i of x (0 = rightmost) */
int bit(int x, int i) { return (x >> i) & 1; }

/* all 32 bits, most significant first */
void bits32(int x, char out[33]) {
    unsigned u = (unsigned)x;
    for (int b = 31; b >= 0; b--) out[31 - b] = (u >> b & 1) ? '1' : '0';
    out[32] = '\\0';
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Sizes worth knowing',
      rows: [
        { op: 'int (32-bit signed)', time: '−2³¹ … 2³¹ − 1', note: 'about ±2.1 · 10⁹' },
        { op: 'long long / long (64-bit)', time: '−2⁶³ … 2⁶³ − 1', note: 'about ±9.2 · 10¹⁸' },
        { op: 'unsigned 32-bit', time: '0 … 2³² − 1', note: 'about 4.3 · 10⁹' },
        { op: 'Bits in n', time: '⌊log₂ n⌋ + 1' },
        { op: 'Read one bit', time: 'O(1)' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['bit-q-bin-read', 'bit-q-bin-write', 'bit-q-bin-neg1', 'bit-q-bin-range', 'bit-q-bin-flip'] },
    {
      t: 'deeper',
      title: 'Why two’s complement won, and overflow',
      blocks: [
        {
          t: 'md',
          md: '**One adder for every sign.** Two’s complement is arithmetic modulo 2^w: −x is stored as 2^w − x. Adding the stored patterns and throwing away the carry out of the top gives the right answer for any signs, so hardware needs no separate subtractor. There is also only one zero, unlike sign-and-magnitude, which has +0 and −0.',
        },
        {
          t: 'md',
          md: '**Overflow wraps.** 2³¹ − 1 + 1 in a 32-bit int gives −2³¹: the pattern 0111…1 + 1 is 1000…0. In C and C++, signed overflow is undefined behaviour, so compilers may assume it never happens; unsigned overflow is defined to wrap. Java defines wrapping for both. Python never overflows, and JavaScript numbers lose precision above 2⁵³ (bitwise operators cut them to 32 bits).',
        },
        {
          t: 'md',
          md: '**The range is lopsided.** A byte holds −128 to 127: there is one more negative number, because zero takes a spot on the non-negative side. That is why −(−128) is still −128 in a byte, and `abs(INT_MIN)` overflows.',
        },
      ],
    },
  ],
}

/* ───────────────────────── 2. AND, OR, XOR, NOT ───────────────────────── */

export const operators: Page = {
  id: 'operators',
  title: 'AND, OR, XOR, NOT',
  summary: 'Four operators that work on every bit position at once, with no carries between columns.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Addition passes carries along the row. The bitwise operators never do. Each column of the answer looks only at the bits straight above it, so all 64 columns are worked out at once in a single instruction.',
    },
    {
      t: 'viz',
      algo: 'bit-ops',
      caption: 'Line the numbers up and decide each column on its own.',
      ask: [{ at: 'col', nth: 4, q: 'bit-q-ask-and' }],
    },
    {
      t: 'md',
      md: '**AND** (`&`) gives 1 only where both bits are 1. **OR** (`|`) gives 1 where at least one is 1. **XOR** (`^`) gives 1 where exactly one is 1, so it marks the places where two numbers differ. **NOT** (`~`) flips every bit; in two’s complement `~x = −x − 1`. Try OR and XOR in the animation with the same a and b.',
    },
    {
      t: 'idea',
      md: '**AND keeps, OR adds, XOR flips, NOT inverts. No column ever looks at its neighbour.**',
      points: ['x & 0 = 0, x & x = x', 'x | 0 = x, x | x = x', 'x ^ 0 = x, x ^ x = 0, and XOR is its own undo', '~x = −x − 1'],
    },
    {
      t: 'viz',
      algo: 'bit-range-and',
      caption: 'The AND of a whole range keeps only the prefix that l and r share.',
      ask: [{ at: 'shift', nth: 2, q: 'bit-q-ask-range-and' }],
    },
    {
      t: 'code',
      title: 'The four operators, and the AND of a range',
      code: {
        cpp: `long long a = 12, b = 10;
long long both = a & b;     // 8   (1000)
long long either = a | b;   // 14  (1110)
long long diff = a ^ b;     // 6   (0110)
long long inv = ~a;         // -13 (= -a - 1)

long long rangeAnd(long long l, long long r) {
    int s = 0;
    while (l != r) { l >>= 1; r >>= 1; s++; }   // keep the shared prefix
    return l << s;
}`,
        java: `long a = 12, b = 10;
long both = a & b;          // 8   (1000)
long either = a | b;        // 14  (1110)
long diff = a ^ b;          // 6   (0110)
long inv = ~a;              // -13 (= -a - 1)

static long rangeAnd(long l, long r) {
    int s = 0;
    while (l != r) { l >>= 1; r >>= 1; s++; }   // keep the shared prefix
    return l << s;
}`,
        python: `a, b = 12, 10
both = a & b                # 8   (1000)
either = a | b              # 14  (1110)
diff = a ^ b                # 6   (0110)
inv = ~a                    # -13 (= -a - 1)

def range_and(l, r):
    s = 0
    while l != r:           # keep the shared prefix
        l >>= 1
        r >>= 1
        s += 1
    return l << s`,
        js: `const a = 12, b = 10;
const both = a & b;         // 8   (1000)
const either = a | b;       // 14  (1110)
const diff = a ^ b;         // 6   (0110)
const inv = ~a;             // -13 (= -a - 1); 32-bit only: use BigInt for more

function rangeAnd(l, r) {   // BigInt arguments
  let s = 0n;
  while (l !== r) { l >>= 1n; r >>= 1n; s++; }
  return l << s;
}`,
        c: `long long a = 12, b = 10;
long long both = a & b;     /* 8   (1000) */
long long either = a | b;   /* 14  (1110) */
long long diff = a ^ b;     /* 6   (0110) */
long long inv = ~a;         /* -13 (= -a - 1) */

long long range_and(long long l, long long r) {
    int s = 0;
    while (l != r) { l >>= 1; r >>= 1; s++; }
    return l << s;
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'a & b, a | b, a ^ b, ~a', time: 'O(1)', note: 'one instruction for a whole word' },
        { op: 'AND of the range l … r', time: 'O(log r)', note: 'a loop would be O(r − l)' },
        { op: 'XOR of 1 … n', time: 'O(1)', note: 'the pattern n, 1, n + 1, 0' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['bit-q-op-or', 'bit-q-op-xor', 'bit-q-op-not', 'bit-q-op-prec', 'bit-q-op-xor-n'] },
    {
      t: 'deeper',
      title: 'Bitwise versus logical, and XOR of 1 to n',
      blocks: [
        {
          t: 'md',
          md: '**`&` is not `&&`.** `&&` and `||` treat whole values as true or false and stop early: `x != 0 && 10 / x > 1` never divides by 0. `&` and `|` always work out both sides, bit by bit. `1 & 2` is 0 but `1 && 2` is true. In C, C++ and Java the bitwise operators also bind more weakly than `==`, so `x & 1 == 0` means `x & (1 == 0)`: always write the brackets.',
        },
        {
          t: 'md',
          md: '**XOR of 0 … n repeats every four.** Work out 0 ^ 1 ^ … ^ n for n = 0, 1, 2, 3, 4, …: you get 0, 1, 3, 0, 4, 1, 7, 0, 8, … The value is n when n mod 4 = 0, 1 when it is 1, n + 1 when it is 2, and 0 when it is 3. Each block 4k … 4k + 3 XORs to 0. Because XOR undoes itself, the XOR of l … r is f(r) ^ f(l − 1).',
        },
      ],
    },
  ],
}

/* ───────────────────────── 3. Shifts ───────────────────────── */

export const shifts: Page = {
  id: 'shifts',
  title: 'Shifts',
  summary: 'Slide every bit left or right: multiply or divide by a power of two, and move bits to where you need them.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'Write a 0 after a decimal number and it is ten times bigger. Do the same in binary and it doubles. Shifting is how you multiply and divide by powers of two, and how you reach bit i at all.',
    },
    {
      t: 'viz',
      algo: 'bit-shift',
      caption: 'A left shift adds a 0 at the bottom: the number doubles.',
      ask: [{ at: 'shift', nth: 1, q: 'bit-q-ask-shl' }],
    },
    {
      t: 'md',
      md: '`x << k` slides every bit k places up and fills the bottom with zeros: it equals x · 2^k, as long as nothing falls off the top. `x >> k` slides them down and drops the last k bits: it equals ⌊x / 2^k⌋ for x ≥ 0. So `1 << i` is the number with only bit i set, and `(x >> i) & 1` reads bit i.',
    },
    {
      t: 'idea',
      md: '**x << k = x · 2^k and x >> k = ⌊x / 2^k⌋. `1 << i` is the mask for bit i.**',
      points: ['Shift a 64-bit 1 for big i: 1LL << 40, 1L << 40', 'A right shift of a negative number copies the sign bit', 'Shifting by the width or more is undefined in C and C++'],
    },
    {
      t: 'viz',
      algo: 'bit-shift',
      initial: { x: '45', k: '2', dir: 'right' },
      caption: 'A right shift drops the last bit: halve and round down.',
      ask: [{ at: 'drop', nth: 2, q: 'bit-q-ask-shr' }],
    },
    {
      t: 'code',
      title: 'Shifts, reversing and rotating 32 bits',
      code: {
        cpp: `long long times = (long long)x << k;   // x * 2^k, in 64 bits
long long half = x >> k;                // floor(x / 2^k) for x >= 0

uint32_t reverseBits(uint32_t x) {
    uint32_t ans = 0;
    for (int i = 0; i < 32; i++) { ans = ans << 1 | (x & 1); x >>= 1; }
    return ans;
}

uint32_t rotl(uint32_t x, int k) {      // 0 <= k < 32
    return k ? (x << k) | (x >> (32 - k)) : x;
}`,
        java: `long times = (long) x << k;             // x * 2^k, in 64 bits
long half = x >> k;                     // floor(x / 2^k) for x >= 0
int logical = -8 >>> 1;                 // >>> fills with 0, >> copies the sign

static int reverseBits(int x) {
    return Integer.reverse(x);          // or the same loop as C++
}

static int rotl(int x, int k) {
    return Integer.rotateLeft(x, k);    // (x << k) | (x >>> (32 - k))
}`,
        python: `times = x << k                          # x * 2^k, never overflows
half = x >> k                           # floor(x / 2^k), negatives too

def reverse_bits(x):                    # 32-bit
    ans = 0
    for _ in range(32):
        ans = ans << 1 | (x & 1)
        x >>= 1
    return ans

def rotl(x, k):                         # 32-bit
    k %= 32
    return ((x << k) | (x >> (32 - k))) & 0xFFFFFFFF`,
        js: `const times = BigInt(x) << BigInt(k);  // << on Numbers is 32-bit only
const half = x >> k;                    // floor(x / 2^k) for 0 <= x < 2^31

function reverseBits(x) {
  let ans = 0;
  for (let i = 0; i < 32; i++) { ans = ((ans << 1) | (x & 1)) >>> 0; x >>>= 1; }
  return ans;
}

const rotl = (x, k) => (k ? ((x << k) | (x >>> (32 - k))) >>> 0 : x >>> 0);`,
        c: `long long times = (long long)x << k;   /* x * 2^k, in 64 bits */
long long half = x >> k;                /* floor(x / 2^k) for x >= 0 */

unsigned reverse_bits(unsigned x) {
    unsigned ans = 0;
    for (int i = 0; i < 32; i++) { ans = ans << 1 | (x & 1u); x >>= 1; }
    return ans;
}

unsigned rotl(unsigned x, int k) {      /* 0 <= k < 32 */
    return k ? (x << k) | (x >> (32 - k)) : x;
}`,
      },
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'x << k, x >> k', time: 'O(1)' },
        { op: 'Reverse 32 bits (loop)', time: 'O(32)', note: 'O(log 32) with swaps of halves' },
        { op: 'Rotate by k', time: 'O(1)', note: 'two shifts and an OR' },
        { op: 'Gray code of i', time: 'O(1)', note: 'i ^ (i >> 1)' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['bit-q-sh-mul', 'bit-q-sh-div', 'bit-q-sh-overflow', 'bit-q-sh-neg', 'bit-q-sh-gray'] },
    {
      t: 'deeper',
      title: 'Arithmetic and logical shifts, and Gray code',
      blocks: [
        {
          t: 'md',
          md: '**Two right shifts.** An *arithmetic* shift copies the sign bit into the top, so −8 >> 1 = −4 (it rounds toward −∞: −7 >> 1 = −4, while −7 / 2 = −3 in C). A *logical* shift fills with zeros. Java and JavaScript give both: `>>` is arithmetic and `>>>` logical. In C and C++ the shift of an unsigned value is logical; for signed values it is arithmetic on every common compiler.',
        },
        {
          t: 'md',
          md: '**Gray code.** g = i ^ (i >> 1) lists all n-bit patterns so that neighbours differ in exactly one bit: 000, 001, 011, 010, 110, … When i becomes i + 1, a block of bits flips; each bit of g is the XOR of two neighbouring bits of i, and inside the block both flip, so only one bit of g changes. Rotary encoders use it so that a sensor between two positions never reads a wild value.',
        },
      ],
    },
  ],
}

/* ───────────────────────── 4. Masks ───────────────────────── */

export const masks: Page = {
  id: 'masks',
  title: 'Masks: set, clear, toggle, test',
  summary: 'A mask picks out the bits you care about. One operator then sets, clears, flips or reads exactly those bits.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Thirty-two light switches fit in one int. To turn on switch 3 without touching the others you do not loop: you build a number with a single 1 at place 3, a **mask**, and combine it with one operator.',
    },
    {
      t: 'viz',
      algo: 'bit-masks',
      caption: 'Build 1 << i, then OR sets, AND with ~mask clears, XOR toggles, AND tests.',
      ask: [{ at: 'mask', nth: 1, q: 'bit-q-ask-set' }],
    },
    {
      t: 'md',
      md: 'With `m = 1 << i`: **set** bit i with `x | m`, **clear** it with `x & ~m`, **toggle** it with `x ^ m`, **test** it with `(x & m) != 0`. A mask can hold many ones: `(1 << k) − 1` is k ones at the bottom, so `x & ((1 << k) − 1)` keeps the low k bits (x mod 2^k), and shifting it picks out any block.',
    },
    {
      t: 'idea',
      md: '**OR with a mask sets, AND with its inverse clears, XOR toggles, AND tests.**',
      points: ['(1 << k) − 1: k ones at the bottom', 'x & (x − 1): x without its lowest 1 bit', 'x & −x: only the lowest 1 bit of x', 'x > 0 and x & (x − 1) = 0: x is a power of two'],
    },
    {
      t: 'viz',
      algo: 'bit-pow2',
      caption: 'n − 1 flips the lowest 1 and the zeros below it; AND wipes that block.',
      ask: [{ at: 'minus', nth: 1, q: 'bit-q-ask-pow2' }],
    },
    {
      t: 'code',
      title: 'Single-bit operations and the lowest set bit',
      code: {
        cpp: `x |= 1LL << i;               // set bit i
x &= ~(1LL << i);            // clear bit i
x ^= 1LL << i;               // toggle bit i
bool on = x >> i & 1;        // test bit i

bool isPow2(long long n) { return n > 0 && (n & (n - 1)) == 0; }
long long lowest(long long n) { return n & -n; }

// bits i..j of n (inclusive)
long long block(long long n, int i, int j) { return (n >> i) & ((1LL << (j - i + 1)) - 1); }`,
        java: `x |= 1L << i;                // set bit i
x &= ~(1L << i);             // clear bit i
x ^= 1L << i;                // toggle bit i
boolean on = (x >> i & 1) == 1;   // test bit i

static boolean isPow2(long n) { return n > 0 && (n & (n - 1)) == 0; }
static long lowest(long n) { return n & -n; }

static long block(long n, int i, int j) { return (n >> i) & ((1L << (j - i + 1)) - 1); }`,
        python: `x |= 1 << i                  # set bit i
x &= ~(1 << i)               # clear bit i
x ^= 1 << i                  # toggle bit i
on = x >> i & 1              # test bit i

def is_pow2(n): return n > 0 and n & (n - 1) == 0
def lowest(n): return n & -n

def block(n, i, j): return (n >> i) & ((1 << (j - i + 1)) - 1)`,
        js: `x |= 1 << i;                 // set bit i   (i < 31; BigInt beyond)
x &= ~(1 << i);              // clear bit i
x ^= 1 << i;                 // toggle bit i
const on = (x >> i) & 1;     // test bit i

const isPow2 = (n) => n > 0 && (n & (n - 1)) === 0;
const lowest = (n) => n & -n;

const block = (n, i, j) => (n >> i) & ((1 << (j - i + 1)) - 1);`,
        c: `x |= 1LL << i;               /* set bit i */
x &= ~(1LL << i);            /* clear bit i */
x ^= 1LL << i;               /* toggle bit i */
int on = x >> i & 1;         /* test bit i */

int is_pow2(long long n) { return n > 0 && (n & (n - 1)) == 0; }
long long lowest(long long n) { return n & -n; }

long long block(long long n, int i, int j) { return (n >> i) & ((1LL << (j - i + 1)) - 1); }`,
      },
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'Set, clear, toggle or test one bit', time: 'O(1)' },
        { op: 'Power of two?', time: 'O(1)', note: 'n & (n − 1)' },
        { op: 'Lowest set bit', time: 'O(1)', note: 'n & −n' },
        { op: 'Read or replace a block of bits', time: 'O(1)', note: 'shift plus a mask' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['bit-q-mk-clear', 'bit-q-mk-toggle', 'bit-q-mk-low', 'bit-q-mk-pow2', 'bit-q-mk-block'] },
    {
      t: 'deeper',
      title: 'Flags, and writing a block into a number',
      blocks: [
        {
          t: 'md',
          md: '**Flags.** File permissions, keyboard modifiers and feature switches are stored as masks: READ = 4, WRITE = 2, EXEC = 1, and `mode & WRITE` asks one question. Unix `chmod 754` is three such 3-bit groups. Sets of up to 64 small numbers fit in one 64-bit word the same way: union is `|`, intersection `&`, and `std::bitset` or `java.util.BitSet` do it for bigger sets, 64 members per instruction.',
        },
        {
          t: 'md',
          md: '**Replacing bits i..j with m.** Make the mask of the block, `((1 << (j − i + 1)) − 1) << i`, clear the block with `n & ~mask`, and OR in `m << i`. Clearing first matters: OR alone keeps old ones that m wants to be zero.',
        },
        {
          t: 'md',
          md: '**Why n & −n works.** −n = ~n + 1. Flipping n turns its trailing zeros into ones and its lowest 1 into 0; adding 1 carries through those ones and stops at that spot, setting it to 1. Every bit above stays flipped, so n and −n share only that one bit. Fenwick trees step through an array with exactly this trick.',
        },
      ],
    },
  ],
}
