import sys


def main():
    w = sys.stdin.readline().strip()
    cnt = [0] * 26
    for ch in w:
        cnt[ord(ch) - 97] += 1
    order = sorted((c for c in range(26) if cnt[c]), key=lambda c: (-cnt[c], c))
    print(''.join(chr(97 + c) * cnt[c] for c in order))


main()
