#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int n, m, *eu, *ev, *start, *fill, *ind, *nb, *q;

static int acyclic(int k) { // do the first k rules still allow an order?
    memset(start, 0, sizeof(int) * (n + 2));
    memset(ind, 0, sizeof(int) * (n + 1));
    for (int i = 0; i < k; i++) {
        start[eu[i] + 1]++;
        ind[ev[i]]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    memcpy(fill, start, sizeof(int) * (n + 2));
    for (int i = 0; i < k; i++) nb[fill[eu[i]]++] = ev[i];
    int head = 0, tail = 0;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) q[tail++] = x;
    while (head < tail) {
        int u = q[head++];
        for (int j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] == 0) q[tail++] = nb[j];
    }
    return tail == n;
}

int main(void) {
    if (scanf("%d %d", &n, &m) != 2) return 0;
    eu = malloc(sizeof(int) * (m + 1));
    ev = malloc(sizeof(int) * (m + 1));
    for (int i = 0; i < m; i++) scanf("%d %d", &eu[i], &ev[i]);
    start = malloc(sizeof(int) * (n + 2));
    fill = malloc(sizeof(int) * (n + 2));
    ind = malloc(sizeof(int) * (n + 1));
    nb = malloc(sizeof(int) * (m + 1));
    q = malloc(sizeof(int) * (n + 1));
    if (acyclic(m)) {
        printf("0\n");
        return 0;
    }
    int lo = 1, hi = m;
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (acyclic(mid)) lo = mid + 1; // still fine: the cycle closes later
        else hi = mid;
    }
    printf("%d\n", lo);
    return 0;
}
