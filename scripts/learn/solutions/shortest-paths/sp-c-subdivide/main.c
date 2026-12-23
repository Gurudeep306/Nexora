#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    /* unit edges after cutting every road into pieces of length 1 */
    int *a = malloc(sizeof(int) * (3 * m + 1)), *b = malloc(sizeof(int) * (3 * m + 1));
    int cnt = 0, towns = n;
    for (int i = 0; i < m; i++) {
        int u, v, w;
        scanf("%d %d %d", &u, &v, &w);
        int prev = u;
        for (int k = 1; k < w; k++) { /* w - 1 new towns in the middle */
            int x = ++towns;
            a[cnt] = prev; b[cnt++] = x;
            prev = x;
        }
        a[cnt] = prev; b[cnt++] = v;
    }
    int *start = calloc(towns + 2, sizeof(int));
    for (int i = 0; i < cnt; i++) { start[a[i] + 1]++; start[b[i] + 1]++; }
    for (int u = 1; u <= towns + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (towns + 2)), *nb = malloc(sizeof(int) * (2 * cnt + 1));
    for (int u = 0; u <= towns + 1; u++) fill[u] = start[u];
    for (int i = 0; i < cnt; i++) { nb[fill[a[i]]++] = b[i]; nb[fill[b[i]]++] = a[i]; }
    int *d = malloc(sizeof(int) * (towns + 1)), *q = malloc(sizeof(int) * (towns + 1));
    for (int u = 0; u <= towns; u++) d[u] = -1;
    d[1] = 0;
    int head = 0, tail = 0;
    q[tail++] = 1;
    while (head < tail) {
        int u = q[head++];
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = nb[k];
            if (d[v] < 0) { d[v] = d[u] + 1; q[tail++] = v; }
        }
    }
    for (int u = 1; u <= n; u++) printf("%d%c", d[u], u == n ? '\n' : ' ');
    return 0;
}
