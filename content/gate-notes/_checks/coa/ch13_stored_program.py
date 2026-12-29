"""Chapter 13, "The program moves into memory": the Manchester Baby again, written apart from the one in the figures."""
from _practice import all_answered, answer, choices

JMP, JRP, LDN, STO, SUB, _, CMP, STP = range(8)
CODE = dict(JMP=JMP, JRP=JRP, LDN=LDN, STO=STO, SUB=SUB, CMP=CMP, STP=STP)
M = 1 << 32

# The first program, June 1948 (amended version), and its numbers.
LISTING = """LDN 24, STO 26, LDN 26, STO 27, LDN 23, SUB 27, CMP, JRP 20, SUB 26, STO 25, LDN 25, CMP, STP,
LDN 26, SUB 21, STO 27, LDN 27, STO 26, JMP 22"""


def word(text):
    op, *s = text.split()
    return CODE[op] * 8192 + (int(s[0]) if s else 0)


def signed(v):
    return (v + M // 2) % M - M // 2


def run(lines, data):
    """(memory, accumulator, instructions done). The counter moves on before each fetch, so the first line is 1."""
    mem = [0] * 32
    for i, text in enumerate(lines, 1):
        mem[i] = word(text.strip())
    for k, v in data.items():
        mem[k] = v % M
    ci = acc = done = 0
    while True:
        ci = (ci + 1) % 32
        w, done = mem[ci], done + 1
        op, s = w >> 13 & 7, w & 31
        if op == JMP:
            ci = mem[s] % 32
        elif op == JRP:
            ci = (ci + mem[s]) % 32
        elif op == LDN:
            acc = -mem[s] % M
        elif op == STO:
            mem[s] = acc
        elif op == CMP:
            ci += acc >= M // 2
        elif op == STP:
            return [signed(v) for v in mem], signed(acc), done
        else:
            acc = (acc - mem[s]) % M


def factor(a, one=1):
    mem, _, done = run(LISTING.replace("\n", " ").split(","), {20: -3, 21: one, 22: 4, 23: -a, 24: a - 1})
    return mem[27], done


def by_hand(a):
    return next(d for d in range(a - 1, 0, -1) if a % d == 0)


ADD = ["LDN 20", "SUB 21", "STO 22", "LDN 22", "STP"]

assert 1 / 200e-6 == 5000 and 32 * 32 // 8 == 128                      # ENIAC's additions a second, the Baby's bytes
assert run(ADD, {20: 25, 21: 17})[1] == 42 and len(ADD) - 1 == 4       # ex-add
assert all(factor(a)[0] == by_hand(a) for a in range(2, 60))
assert factor(7)[0] == 1 and by_hand(2**18) == 131072                  # ex-prime, the big run
assert factor(13)[1] > 1.5 * factor(12)[1]                             # "so many more instructions than 12"
assert factor(12, one=1 | 1 << 1)[0] == 2                              # the experiment with line 21
assert word("LDN 27") == 16411                                         # ex-word
# More than two million instructions. With q = n // d summed over the divisors tried, a run takes 3q + 13 for each divisor, less 1.
def count(a):
    tried = range(by_hand(a), a)
    return 3 * sum(a // d for d in tried) + 13 * len(tried) - 1


assert all(factor(a)[1] == count(a) for a in range(2, 60))
assert 2_000_000 < count(2**18) < 2_200_000
assert count(2**18) * 1.2e-3 / 60 < 52                                 # "its clock shows a little less"

answer("nx-coa-13-02-q01", "C")
answer("nx-coa-13-02-q02", choices(A=True, B=True, C=False, D=True))
answer("nx-coa-13-02-q03", run(ADD, {20: 9, 21: 4})[1])
answer("nx-coa-13-02-q04", word("SUB 26"))
answer("nx-coa-13-02-q05", factor(15)[0])
all_answered("nx-coa-13-02-")
