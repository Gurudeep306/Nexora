MOD = 10 ** 9 + 7
n = int(input())
end0, end1 = 1, 1                      # length 1: "0" and "1"
for _ in range(n - 1):
    end0, end1 = (end0 + end1) % MOD, end0   # 0 after anything, 1 only after 0
print((end0 + end1) % MOD)
