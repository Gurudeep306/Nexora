import sys


def main():
    t = sys.stdin.read().split()
    q = int(t[0])
    prv, nxt, fc = [0] * (q + 2), [0] * (q + 2), [0] * (q + 2)   # node c = count c, 0 = sentinel

    def unlink(c):
        nxt[prv[c]] = nxt[c]
        prv[nxt[c]] = prv[c]

    def insert_after(a, c):
        prv[c], nxt[c] = a, nxt[a]
        prv[nxt[a]] = c
        nxt[a] = c

    cnt = {}
    out = []
    p = 1
    for _ in range(q):
        op = t[p]
        p += 1
        if op == 'inc':
            k = t[p]
            p += 1
            c = cnt.get(k, 0)
            if fc[c + 1] == 0:
                insert_after(c, c + 1)          # c + 1 sits right after c
            fc[c + 1] += 1
            if c > 0:
                fc[c] -= 1
                if fc[c] == 0:
                    unlink(c)
            cnt[k] = c + 1
        elif op == 'dec':
            k = t[p]
            p += 1
            if k not in cnt:
                continue
            c = cnt[k]
            if c > 1:
                if fc[c - 1] == 0:
                    insert_after(prv[c], c - 1)  # right before c
                fc[c - 1] += 1
                cnt[k] = c - 1
            else:
                del cnt[k]
            fc[c] -= 1
            if fc[c] == 0:
                unlink(c)
        else:
            out.append(str(prv[0] if op == 'max' else nxt[0]))
    print('\n'.join(out) if out else 'NONE')


main()
