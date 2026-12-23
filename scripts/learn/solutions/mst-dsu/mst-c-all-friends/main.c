#include <stdio.h>
#include <stdlib.h>

typedef struct { int t, a, b; } Log;
static int *parent;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

static int by_t(const void *a, const void *b) {
    int x = ((const Log *)a)->t, y = ((const Log *)b)->t;
    return (x > y) - (x < y);
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    Log *logs = malloc((m + 1) * sizeof(Log));
    for (int i = 0; i < m; i++) if (scanf("%d %d %d", &logs[i].t, &logs[i].a, &logs[i].b) != 3) return 0;
    qsort(logs, m, sizeof(Log), by_t);
    parent = malloc((n + 1) * sizeof(int));
    for (int i = 0; i <= n; i++) parent[i] = i;
    int groups = n, ans = n == 1 ? 0 : -1;
    if (n > 1)
        for (int i = 0; i < m; i++) { /* replay the log in time order */
            int x = find(logs[i].a), y = find(logs[i].b);
            if (x == y) continue;
            parent[x] = y;
            if (--groups == 1) { ans = logs[i].t; break; }
        }
    printf("%d\n", ans);
    return 0;
}
