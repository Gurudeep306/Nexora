import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    iv = [(int(v[1 + 2 * i]), int(v[2 + 2 * i])) for i in range(n)]
    a, b = int(v[1 + 2 * n]), int(v[2 + 2 * n])
    out, i = [], 0
    while i < n and iv[i][1] < a:
        out.append(iv[i])
        i += 1
    while i < n and iv[i][0] <= b:
        a, b = min(a, iv[i][0]), max(b, iv[i][1])
        i += 1
    out.append((a, b))
    out += iv[i:]
    sys.stdout.write(str(len(out)) + '\n' + ''.join(f"{s} {e}\n" for s, e in out))


main()
