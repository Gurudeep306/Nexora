t = input().strip()
p = input().strip()
n, m = len(t), len(p)
ans = -1
for i in range(n - m + 1):
    if t[i:i + m] == p:  # compares character by character, stopping at the first mismatch
        ans = i
        break
print(ans)
