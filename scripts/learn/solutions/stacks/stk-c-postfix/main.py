import sys

def tdiv(a, b):                     # integer division rounding toward zero
    q = abs(a) // abs(b)
    return q if (a >= 0) == (b > 0) else -q

def main():
    toks = sys.stdin.read().split()[1:]
    st = []
    for t in toks:
        if len(t) == 1 and t in '+-*/':
            b, a = st.pop(), st.pop()           # the top is the RIGHT operand
            st.append(a + b if t == '+' else a - b if t == '-' else a * b if t == '*' else tdiv(a, b))
        else:
            st.append(int(t))
    print(st[0])

main()
