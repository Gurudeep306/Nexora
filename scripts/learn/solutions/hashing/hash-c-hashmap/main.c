#include <stdio.h>

#define M (1 << 17)
#define MAXQ 200005
static int head[M];
static int key[MAXQ], val[MAXQ], nxt[MAXQ], nodes;

static int *find(int k) {           /* the link pointing at k's node (or the 0 at a chain's end) */
    int *p = &head[k & (M - 1)];
    while (*p && key[*p] != k) p = &nxt[*p];
    return p;
}

int main(void) {
    int q, k, v;
    char op[16];
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        scanf("%15s %d", op, &k);
        int *p = find(k);
        if (op[0] == 'p') {
            scanf("%d", &v);
            if (*p) val[*p] = v;
            else { key[++nodes] = k; val[nodes] = v; nxt[nodes] = 0; *p = nodes; }
        } else if (op[0] == 'g') {
            printf("%d\n", *p ? val[*p] : -1);
        } else if (*p) {
            *p = nxt[*p];
        }
    }
    return 0;
}
