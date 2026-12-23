import sys

def main():
    lines = sys.stdin.read().split('\n')
    q = int(lines[0])
    freq, group, maxf, out = {}, [[]], 0, []
    for line in lines[1:1 + q]:
        p = line.split()
        if p[0] == 'push':
            x = p[1]
            f = freq.get(x, 0) + 1
            freq[x] = f
            if f == len(group):
                group.append([])
            group[f].append(x)          # a fresh copy on its new level
            maxf = max(maxf, f)
        elif maxf == 0:
            out.append('EMPTY')
        else:
            x = group[maxf].pop()
            freq[x] -= 1
            if not group[maxf]:
                maxf -= 1
            out.append(x)
    print('\n'.join(out))

main()
