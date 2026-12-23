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
    int *ind = calloc(n + 1, sizeof(int));
    for (int i = 0; i < m; i++) ind[ev[i]]++;
    int *order = malloc(sizeof(int) * (n + 1));
    int head = 0, tail = 0;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) order[tail++] = x;
    while (head < tail) {
        int u = order[head++];
        for (int j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] == 0) order[tail++] = nb[j];
    }
    char *s = malloc(n + 2);
    char *win = calloc(n + 1, 1);
    for (int k = n - 1; k >= 0; k--) { // every move from u is already settled
        int u = order[k];
        for (int j = start[u]; j < start[u + 1]; j++) if (!win[nb[j]]) { win[u] = 1; break; }
    }
    for (int u = 1; u <= n; u++) s[u - 1] = win[u] ? 'W' : 'L';
    s[n] = 0;
    printf("%s\n", s);
    return 0;
}
