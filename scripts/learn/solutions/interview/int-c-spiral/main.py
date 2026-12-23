import sys


def main():
    data = sys.stdin.buffer.read().split()
    R, C = int(data[0]), int(data[1])
    m = [data[2 + r * C:2 + (r + 1) * C] for r in range(R)]
    out = []
    top, bot, lf, rt = 0, R - 1, 0, C - 1
    while top <= bot and lf <= rt:
        out.extend(m[top][c] for c in range(lf, rt + 1))
        out.extend(m[r][rt] for r in range(top + 1, bot + 1))
        if top < bot:  # not a single row
            out.extend(m[bot][c] for c in range(rt - 1, lf - 1, -1))
        if lf < rt:  # not a single column
            out.extend(m[r][lf] for r in range(bot - 1, top, -1))
        top, bot, lf, rt = top + 1, bot - 1, lf + 1, rt - 1
    print(b' '.join(out).decode())


main()
