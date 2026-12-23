#include <stdio.h>
#include <string.h>

#define M (1 << 17)
#define MAXQ 200005
static int head[M];                 /* 0 = empty chain; nodes are numbered from 1 */
static int key[MAXQ], nxt[MAXQ], nodes;

static int *find(int x) {           /* pointer to the link that points at x's node, or at 0 */
    int *p = &head[x & (M - 1)];
    while (*p && key[*p] != x) p = &nxt[*p];
    return p;
}

int main(void) {
    int q, x;
    char op[16];
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        scanf("%15s %d", op, &x);
        int *p = find(x);
        if (op[0] == 'a') {
            if (!*p) { key[++nodes] = x; nxt[nodes] = 0; *p = nodes; }
        } else if (op[0] == 'r') {
            if (*p) *p = nxt[*p];   /* unlink */
        } else {
            puts(*p ? "true" : "false");
        }
    }
    return 0;
}
