import sys


def parse(s):
    i, n = 0, len(s)
    while i < n and s[i] == ' ':  # 1. spaces
        i += 1
    sign = 1
    if i < n and s[i] in '+-':  # 2. one sign
        sign = -1 if s[i] == '-' else 1
        i += 1
    v = 0
    while i < n and '0' <= s[i] <= '9':  # 3. digits, capped at 2^31
        v = min(v * 10 + ord(s[i]) - 48, 2**31)
        i += 1
    return max(-2**31, min(2**31 - 1, sign * v))  # 4. clamp


def main():
    lines = sys.stdin.read().split('\n')
    q = int(lines[0])
    out = []
    for k in range(q):
        line = lines[1 + k] if 1 + k < len(lines) else ''
        out.append(str(parse(line.rstrip('\r'))))
    print('\n'.join(out))


main()
