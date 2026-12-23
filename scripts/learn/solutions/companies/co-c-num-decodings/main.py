s = input().strip()
MOD = 10**9 + 7
prev2, prev1 = 1, (1 if s[0] != '0' else 0)        # empty prefix, first digit
for i in range(1, len(s)):
    cur = 0
    if s[i] != '0':
        cur += prev1                                # last digit alone
    if s[i - 1] == '1' or (s[i - 1] == '2' and s[i] <= '6'):
        cur += prev2                                # last two: 10..26
    prev2, prev1 = prev1, cur % MOD
print(prev1)
