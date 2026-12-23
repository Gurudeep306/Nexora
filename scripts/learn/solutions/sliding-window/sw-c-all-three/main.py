import sys


def main():
    s = sys.stdin.readline().strip()
    a = [ord(c) - 97 for c in s]
    cnt = [0, 0, 0]
    l = count = 0
    for r in range(len(a)):
        cnt[a[r]] += 1
        while cnt[0] and cnt[1] and cnt[2]:
            cnt[a[l]] -= 1
            l += 1
        count += l
    print(count)


main()
