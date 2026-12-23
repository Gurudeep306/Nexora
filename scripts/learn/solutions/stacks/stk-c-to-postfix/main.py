import sys

PREC = {'+': 1, '-': 1, '*': 2, '/': 2, '^': 3}

def to_postfix(s):
    out, ops = [], []
    for c in s:
        if c.isalpha():
            out.append(c)
        elif c == '(':
            ops.append(c)
        elif c == ')':
            while ops[-1] != '(':
                out.append(ops.pop())
            ops.pop()
        else:
            # pop what must run first: stronger, or equally strong and c groups left to right
            while ops and ops[-1] != '(' and (PREC[ops[-1]] > PREC[c] or (PREC[ops[-1]] == PREC[c] and c != '^')):
                out.append(ops.pop())
            ops.append(c)
    while ops:
        out.append(ops.pop())
    return ''.join(out)

print(to_postfix(sys.stdin.readline().strip()))
