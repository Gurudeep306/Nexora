VAL = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}
s = input().strip()
total = 0
for i, c in enumerate(s):
    if i + 1 < len(s) and VAL[c] < VAL[s[i + 1]]:
        total -= VAL[c]
    else:
        total += VAL[c]
print(total)
