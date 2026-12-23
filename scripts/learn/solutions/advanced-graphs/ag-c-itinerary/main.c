#include <stdio.h>
#include <stdlib.h>

static int byPair(const void *x, const void *y) {
    const int *a = x, *b = y;
    return a[0] != b[0] ? (a[0] > b[0]) - (a[0] < b[0]) : (a[1] > b[1]) - (a[1] < b[1]);
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *e = malloc((2 * m + 2) * sizeof(int));
    int *outd = calloc(n + 1, sizeof(int)), *ind = calloc(n + 1, sizeof(int));
    for (int i = 0; i < m; i++) {
        if (scanf("%d %d", &e[2 * i], &e[2 * i + 1]) != 2) return 0;
        outd[e[2 * i]]++; ind[e[2 * i + 1]]++;
    }
    qsort(e, m, 2 * sizeof(int), byPair);       /* each stop's tickets, smallest first */
    int start = -1, plus = 0, minus = 0;
    for (int v = 1; v <= n; v++) {
        int d = outd[v] - ind[v];
        if (d == 1) { plus++; start = v; }
        else if (d == -1) minus++;
        else if (d != 0) { puts("IMPOSSIBLE"); return 0; }
    }
    if (plus > 1 || plus != minus) { puts("IMPOSSIBLE"); return 0; }
    if (start == -1) start = e[0];               /* the smallest stop with a ticket */
    int *first = calloc(n + 2, sizeof(int)), *ptr = malloc((n + 2) * sizeof(int));
    for (int i = 0; i < m; i++) first[e[2 * i] + 1]++;
    for (int v = 1; v <= n + 1; v++) first[v] += first[v - 1];
    for (int v = 0; v <= n + 1; v++) ptr[v] = first[v];
    int *st = malloc((m + 2) * sizeof(int)), *path = malloc((m + 2) * sizeof(int)), top = 0, len = 0;
    st[top++] = start;
    while (top > 0) {
        int u = st[top - 1];
        if (ptr[u] < first[u + 1]) st[top++] = e[2 * (ptr[u]++) + 1];
        else path[len++] = st[--top];
    }
    if (len != m + 1) { puts("IMPOSSIBLE"); return 0; }
    for (int i = m; i >= 0; i--) printf("%d%c", path[i], i ? ' ' : '\n');
    return 0;
}
