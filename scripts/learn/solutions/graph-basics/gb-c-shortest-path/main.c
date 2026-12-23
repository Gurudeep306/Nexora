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
    /* distances measured FROM n, so every step can check "is this one closer?" */
    int *d = malloc(sizeof(int) * (n + 1));
    for (int u = 0; u <= n; u++) d[u] = -1;
    int *q = malloc(sizeof(int) * (n + 1));
    int head = 0, tail = 0;
    d[n] = 0;
    q[tail++] = n;
    while (head < tail) {
        int u = q[head++];
        for (int k = start[u]; k < start[u + 1]; k++)
            if (d[nb[k]] == -1) { d[nb[k]] = d[u] + 1; q[tail++] = nb[k]; }
    }
    if (d[1] == -1) { printf("-1\n"); return 0; }
    printf("%d\n1", d[1]);
    int u = 1;
    while (u != n) {
        int best = n + 1;
        for (int k = start[u]; k < start[u + 1]; k++)
            if (d[nb[k]] == d[u] - 1 && nb[k] < best) best = nb[k]; /* smallest step that stays shortest */
        u = best;
        printf(" %d", u);
    }
    printf("\n");
    return 0;
}
