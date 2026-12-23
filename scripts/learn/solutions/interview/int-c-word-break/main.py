import sys


def main():
    lines = sys.stdin.read().split('\n')
    text = lines[0].strip()
    m = int(lines[1])
    words = set(lines[2].split()[:m])
    L = max(len(w) for w in words)
    n = len(text)
    ok = [True] + [False] * n           # the empty prefix is cut
    for i in range(1, n + 1):
        for ln in range(1, min(L, i) + 1):
            if ok[i - ln] and text[i - ln:i] in words:   # last piece is a word
                ok[i] = True
                break
    print('YES' if ok[n] else 'NO')


main()
