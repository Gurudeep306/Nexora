import sys

def tdiv(a, b):
    q = abs(a) // abs(b)
    return q if (a >= 0) == (b > 0) else -q

def main():
    toks = sys.stdin.read().split()[1:]
    st = []
    for t in reversed(toks):
        if len(t) == 1 and t in '+-*/':
            a, b = st.pop(), st.pop()           # the top is the LEFT operand
            st.append(a + b if t == '+' else a - b if t == '-' else a * b if t == '*' else tdiv(a, b))
        else:
            st.append(int(t))
    print(st[0])

main()
