import sys


def main():
    s = sys.stdin.read().split()[0]
    r = s[::-1]
    t = s + '#' + r
    pi = [0] * len(t)
    for i in range(1, len(t)):
        j = pi[i - 1]
        while j and t[i] != t[j]:
            j = pi[j - 1]
        if t[i] == t[j]:
            j += 1
        pi[i] = j
    k = pi[-1]                          # longest palindromic prefix of s
    sys.stdout.write(r[:len(s) - k] + s + '\n')


main()
