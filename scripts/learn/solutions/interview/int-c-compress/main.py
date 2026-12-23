import sys


def main():
    s = sys.stdin.readline().strip()
    out, i, n = [], 0, len(s)
    while i < n:
        j = i
        while j < n and s[j] == s[i]:  # s[i..j-1] is one run
            j += 1
        out.append(s[i] + (str(j - i) if j - i > 1 else ''))
        i = j
    print(''.join(out))


main()
