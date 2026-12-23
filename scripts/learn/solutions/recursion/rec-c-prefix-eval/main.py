MOD = 10**9 + 7
tokens = input().split()
st = []
for x in reversed(tokens):                # right to left
    if x in ('+', '-', '*'):
        a = st.pop()                      # first operand
        b = st.pop()                      # second operand
        if x == '+':
            st.append((a + b) % MOD)
        elif x == '-':
            st.append((a - b) % MOD)
        else:
            st.append(a * b % MOD)
    else:
        st.append(int(x) % MOD)
print(st[0])
