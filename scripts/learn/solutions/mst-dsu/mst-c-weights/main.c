#include <stdio.h>
#include <stdlib.h>

static int *p;
static long long *off; /* weight[v] − weight[parent] (− weight[root] after find) */

static int find(int a) {
    int r = a;
    long long acc = 0;
    while (p[r] != r) { acc += off[r]; r = p[r]; }
    while (p[a] != a) {
        int nxt = p[a];
        long long old = off[a];
        off[a] = acc; p[a] = r;
        acc -= old;
        a = nxt;
    }
    return r;
}

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    p = malloc((n + 1) * sizeof(int));
    off = calloc(n + 1, sizeof(long long));
    for (int i = 0; i <= n; i++) p[i] = i;
    char op[4];
    while (q--) {
        int a, b;
        if (scanf("%3s %d %d", op, &a, &b) != 3) break;
        if (op[0] == '!') {
            long long w;
            if (scanf("%lld", &w) != 1) break;
            int ra = find(a), rb = find(b);
            if (ra != rb) { p[rb] = ra; off[rb] = off[a] + w - off[b]; } /* weight[b] − weight[a] = w */
        } else if (find(a) == find(b)) {
            printf("%lld\n", off[b] - off[a]);
        } else {
            printf("UNKNOWN\n");
        }
    }
    return 0;
}
