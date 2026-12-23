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
    char *seen = calloc(n + 1, 1);
    int *q = malloc(sizeof(int) * (n + 1));
    long long ans = (long long)n * (n - 1) / 2; /* all pairs ... */
    for (int s = 1; s <= n; s++) {
        if (seen[s]) continue;
        int head = 0, tail = 0;
        seen[s] = 1;
        q[tail++] = s;
        while (head < tail) {
            int u = q[head++];
            for (int k = start[u]; k < start[u + 1]; k++)
                if (!seen[nb[k]]) { seen[nb[k]] = 1; q[tail++] = nb[k]; }
        }
        ans -= (long long)tail * (tail - 1) / 2; /* ... minus the pairs that share a component */
    }
    printf("%lld\n", ans);
    return 0;
}
