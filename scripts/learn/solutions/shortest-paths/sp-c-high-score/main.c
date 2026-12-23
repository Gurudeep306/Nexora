#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

static int n;

static void csr(int m, int *a, int *b, int **start, int **nb) {
    *start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) (*start)[a[i] + 1]++;
    for (int u = 1; u <= n + 1; u++) (*start)[u] += (*start)[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = (*start)[u];
    *nb = malloc(sizeof(int) * (m + 1));
    for (int i = 0; i < m; i++) (*nb)[fill[a[i]]++] = b[i];
    free(fill);
}

/* marks everything reachable from the seeds */
static char *spread(int *seeds, int cnt, int *start, int *nb) {
    char *mark = calloc(n + 1, 1);
    int *st = malloc(sizeof(int) * (n + 1)), top = 0;
    for (int i = 0; i < cnt; i++) if (!mark[seeds[i]]) { mark[seeds[i]] = 1; st[top++] = seeds[i]; }
    while (top > 0) {
        int u = st[--top];
        for (int k = start[u]; k < start[u + 1]; k++)
            if (!mark[nb[k]]) { mark[nb[k]] = 1; st[top++] = nb[k]; }
    }
    free(st);
    return mark;
}

int main(void) {
    int m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1)), *ew = malloc(sizeof(int) * (m + 1));
    for (int i = 0; i < m; i++) {
        scanf("%d %d %d", &eu[i], &ev[i], &ew[i]);
        ew[i] = -ew[i]; /* negated values */
    }
    const long long INF = LLONG_MAX;
    long long *d = malloc(sizeof(long long) * (n + 1));
    for (int u = 0; u <= n; u++) d[u] = INF;
    d[1] = 0;
    for (int round = 1; round < n; round++) {
        int changed = 0;
        for (int i = 0; i < m; i++)
            if (d[eu[i]] != INF && d[eu[i]] + ew[i] < d[ev[i]]) { d[ev[i]] = d[eu[i]] + ew[i]; changed = 1; }
        if (!changed) break;
    }
    int *seeds = malloc(sizeof(int) * (m + 1)), cnt = 0;
    for (int i = 0; i < m; i++)
        if (d[eu[i]] != INF && d[eu[i]] + ew[i] < d[ev[i]]) seeds[cnt++] = ev[i]; /* fed by a positive loop */
    int *fs, *fn, *rs, *rn;
    csr(m, eu, ev, &fs, &fn);
    csr(m, ev, eu, &rs, &rn);
    int target[1] = {n};
    char *unlimited = spread(seeds, cnt, fs, fn), *toN = spread(target, 1, rs, rn);
    for (int v = 1; v <= n; v++)
        if (unlimited[v] && toN[v]) { printf("-1\n"); return 0; }
    printf("%lld\n", -d[n]);
    return 0;
}
