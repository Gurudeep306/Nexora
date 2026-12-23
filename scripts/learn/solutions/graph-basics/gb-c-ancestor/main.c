#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    int *start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) {
        scanf("%d %d", &eu[i], &ev[i]);
        start[eu[i] + 1]++;
        start[ev[i] + 1]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    int *nb = malloc(sizeof(int) * (2 * m + 1));
    for (int i = 0; i < m; i++) {
        nb[fill[eu[i]]++] = ev[i];
        nb[fill[ev[i]]++] = eu[i];
    }
    int *tin = calloc(n + 1, sizeof(int)), *tout = calloc(n + 1, sizeof(int));
    int *parent = calloc(n + 1, sizeof(int));
    int *nxt = malloc(sizeof(int) * (n + 1)); /* progress through each list */
    for (int u = 0; u <= n; u++) nxt[u] = start[u];
    int *st = malloc(sizeof(int) * (n + 1));
    int top = 0, timer = 1;
    tin[1] = 1;
    st[top++] = 1;
    while (top > 0) {
        int u = st[top - 1];
        if (nxt[u] < start[u + 1]) {
            int v = nb[nxt[u]++];
            if (v != parent[u]) { parent[v] = u; tin[v] = ++timer; st[top++] = v; } /* enter v */
        } else {
            tout[u] = ++timer; /* leave u: its whole subtree is done */
            top--;
        }
    }
    int q;
    scanf("%d", &q);
    while (q--) {
        int a, b;
        scanf("%d %d", &a, &b);
        puts(tin[a] <= tin[b] && tout[b] <= tout[a] ? "YES" : "NO");
    }
    return 0;
}
