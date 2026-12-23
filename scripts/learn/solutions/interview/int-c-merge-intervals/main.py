import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    iv = sorted((int(data[1 + 2 * i]), int(data[2 + 2 * i])) for i in range(n))  # by start, then end
    out = []
    for l, r in iv:
        if out and l <= out[-1][1]:
            out[-1][1] = max(out[-1][1], r)  # joins the last block
        else:
            out.append([l, r])
    print(len(out))
    print('\n'.join(f"{l} {r}" for l, r in out))


main()
