import sys


def main():
    data = sys.stdin.buffer.read().split()
    q = int(data[0])
    cnt, out = {}, []
    for name in data[1:1 + q]:
        c = cnt.get(name, 0)
        out.append(c)
        cnt[name] = c + 1
    print('\n'.join(map(str, out)))


main()
