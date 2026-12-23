MOD = 10 ** 9 + 7
s = input().strip()
prev2, prev1 = 1, (1 if s[0] != '0' else 0)    # ways[0], ways[1]
for i in range(2, len(s) + 1):
    cur = 0
    if s[i - 1] != '0':
        cur += prev1                           # last letter: one digit
    if 10 <= int(s[i - 2:i]) <= 26:
        cur += prev2                           # last letter: two digits
    prev2, prev1 = prev1, cur % MOD
print(prev1)
