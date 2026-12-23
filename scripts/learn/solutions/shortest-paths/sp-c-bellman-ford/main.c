#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1)), *ew = malloc(sizeof(int) * (m + 1));
    int *start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) {
        scanf("%d %d %d", &eu[i], &ev[i], &ew[i]);
        start[eu[i] + 1]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2)), *nb = malloc(sizeof(int) * (m + 1));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    for (int i = 0; i < m; i++) nb[fill[eu[i]]++] = ev[i];
    const long long INF = LLONG_MAX;
    long long *d = malloc(sizeof(long long) * (n + 1));
    for (int u = 0; u <= n; u++) d[u] = INF;
    d[1] = 0;
    for (int round = 1; round < n; round++) { /* at most n - 1 rounds */
        int changed = 0;
        for (int i = 0; i < m; i++)
            if (d[eu[i]] != INF && d[eu[i]] + ew[i] < d[ev[i]]) { d[ev[i]] = d[eu[i]] + ew[i]; changed = 1; }
        if (!changed) break;
    }
    char *neg = calloc(n + 1, 1);
    int *st = malloc(sizeof(int) * (n + 1)), top = 0;
    for (int i = 0; i < m; i++) /* still improving: a negative cycle feeds v */
        if (d[eu[i]] != INF && d[eu[i]] + ew[i] < d[ev[i]] && !neg[ev[i]]) { neg[ev[i]] = 1; st[top++] = ev[i]; }
    while (top > 0) { /* and everything v can reach */
        int u = st[--top];
        for (int k = start[u]; k < start[u + 1]; k++)
            if (!neg[nb[k]]) { neg[nb[k]] = 1; st[top++] = nb[k]; }
    }
    for (int v = 1; v <= n; v++) {
        if (neg[v]) printf("-INF");
        else if (d[v] == INF) printf("INF");
        else printf("%lld", d[v]);
        putchar(v == n ? '\n' : ' ');
    }
    return 0;
}
