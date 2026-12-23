#include <stdio.h>

#define EMPTY (-1LL)
#define TOMB (-2LL)
static long long t[1005];
static int m, tomb, stop, probes;

static int search(long long k) {
    tomb = stop = -1;
    int p = (int)(k % m);
    for (probes = 1; probes <= m; probes++, p = (p + 1) % m) {
        if (t[p] == EMPTY) { stop = p; return -1; }
        if (t[p] == k) return p;
        if (t[p] == TOMB && tomb < 0) tomb = p;
    }
    probes = m;
    return -1;
}

int main(void) {
    int q;
    if (scanf("%d %d", &m, &q) != 2) return 0;
    for (int i = 0; i < m; i++) t[i] = EMPTY;
    while (q--) {
        char op;
        long long k;
        scanf(" %c %lld", &op, &k);
        int at = search(k);
        if (op == 'I') { if (at < 0) t[tomb >= 0 ? tomb : stop] = k; }
        else if (op == 'D') { if (at >= 0) t[at] = TOMB; }
        else printf("%s %d\n", at >= 0 ? "FOUND" : "ABSENT", probes);
    }
    return 0;
}
