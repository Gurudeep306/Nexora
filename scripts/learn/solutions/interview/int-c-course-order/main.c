#include <stdio.h>
#include <stdlib.h>

static int *h, sz;   /* binary min-heap: the smallest ready course first */

static void push(int x) {
    int i = sz++;
    h[i] = x;
    while (i > 0 && h[(i - 1) / 2] > h[i]) { int p = (i - 1) / 2, t = h[p]; h[p] = h[i]; h[i] = t; i = p; }
}
static int pop(void) {
    int top = h[0], i = 0;
    h[0] = h[--sz];
    for (;;) {
        int s = i, l = 2 * i + 1, r = l + 1;
        if (l < sz && h[l] < h[s]) s = l;
        if (r < sz && h[r] < h[s]) s = r;
        if (s == i) break;
        int t = h[s]; h[s] = h[i]; h[i] = t; i = s;
    }
    return top;
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *head = malloc((n + 1) * sizeof *head), *nxt = malloc((m + 1) * sizeof *nxt);
    int *to = malloc((m + 1) * sizeof *to), *indeg = calloc(n + 1, sizeof *indeg);
    for (int u = 0; u <= n; u++) head[u] = -1;
    for (int i = 0; i < m; i++) {
        int a, b;
        scanf("%d %d", &a, &b);
        to[i] = b; nxt[i] = head[a]; head[a] = i;
        indeg[b]++;
    }
    h = malloc((n + 1) * sizeof *h);
    int *order = malloc(n * sizeof *order), taken = 0;
    for (int u = 1; u <= n; u++) if (indeg[u] == 0) push(u);
    while (sz > 0) {
        int u = pop();
        order[taken++] = u;
        for (int e = head[u]; e != -1; e = nxt[e]) if (--indeg[to[e]] == 0) push(to[e]);
    }
    if (taken < n) { printf("-1\n"); return 0; }   /* a cycle */
    for (int i = 0; i < n; i++) printf("%d%c", order[i], i + 1 < n ? ' ' : '\n');
    return 0;
}
