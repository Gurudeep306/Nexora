#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    int *start = calloc(n + 2, sizeof(int));
    int *out = calloc(n + 1, sizeof(int));
    for (int i = 0; i < m; i++) {
        scanf("%d %d", &eu[i], &ev[i]);
        start[ev[i] + 1]++;
        out[eu[i]]++; /* arrows of u not yet known to be safe */
    }
    for (int v = 1; v <= n + 1; v++) start[v] += start[v - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int v = 0; v <= n + 1; v++) fill[v] = start[v];
    int *rev = malloc(sizeof(int) * (m + 1));
    for (int i = 0; i < m; i++) rev[fill[ev[i]]++] = eu[i]; /* who points to v */
    char *safe = calloc(n + 1, 1);
    int *q = malloc(sizeof(int) * (n + 1));
    int head = 0, tail = 0;
    for (int x = 1; x <= n; x++)
        if (out[x] == 0) q[tail++] = x; /* dead ends are safe */
    while (head < tail) {
        int u = q[head++];
        safe[u] = 1;
        for (int k = start[u]; k < start[u + 1]; k++)
            if (--out[rev[k]] == 0) q[tail++] = rev[k]; /* every arrow leads to a safe node */
    }
    printf("%d\n", tail);
    int first = 1;
    for (int x = 1; x <= n; x++)
        if (safe[x]) { printf(first ? "%d" : " %d", x); first = 0; }
    if (tail > 0) printf("\n");
    return 0;
}
