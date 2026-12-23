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
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    int *nb = malloc(sizeof(int) * (2 * m + 1));
    for (int i = 0; i < m; i++) {
        nb[fill[eu[i]]++] = ev[i];
    }
    int s;
    scanf("%d", &s);
    char *seen = calloc(n + 1, 1);
    int *st = malloc(sizeof(int) * (n + 1));
    int top = 0, count = 1;
    seen[s] = 1;
    st[top++] = s;
    while (top > 0) {
        int u = st[--top];
        for (int k = start[u]; k < start[u + 1]; k++)
            if (!seen[nb[k]]) { seen[nb[k]] = 1; count++; st[top++] = nb[k]; } /* counted once */
    }
    printf("%d\n", count);
    return 0;
}
