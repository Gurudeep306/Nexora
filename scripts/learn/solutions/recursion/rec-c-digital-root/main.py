s = input().strip()
d = sum(map(int, s))            # the one big digit sum
while d >= 10:                  # root(n) = root(digitSum(n)), as a loop
    d = sum(map(int, str(d)))
print(d)
