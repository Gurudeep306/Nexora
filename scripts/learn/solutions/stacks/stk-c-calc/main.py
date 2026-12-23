import sys

PREC = {'+': 1, '-': 1, '*': 2, '/': 2}

def tdiv(a, b):
    q = abs(a) // abs(b)
    return q if (a >= 0) == (b > 0) else -q

def calc(s):
    nums, ops = [], []

    def reduce():
        b, a = nums.pop(), nums.pop()
        op = ops.pop()
        nums.append(a + b if op == '+' else a - b if op == '-' else a * b if op == '*' else tdiv(a, b))

    i, n = 0, len(s)
    while i < n:
        c = s[i]
        if c.isdigit():
            j = i
            while j < n and s[j].isdigit():
                j += 1
            nums.append(int(s[i:j]))
            i = j
            continue
        if c == '(':
            ops.append(c)
        elif c == ')':
            while ops[-1] != '(':
                reduce()
            ops.pop()
        elif c in PREC:
            while ops and ops[-1] != '(' and PREC[ops[-1]] >= PREC[c]:
                reduce()
            ops.append(c)
        i += 1
    while ops:
        reduce()
    return nums[0]

print(calc(sys.stdin.readline().rstrip('\n')))
