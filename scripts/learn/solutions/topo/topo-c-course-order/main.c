#include <stdio.h>
#include <stdlib.h>

static int *h, size = 0;

static void push(int x) {
    int i = size++;
    h[i] = x;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (h[p] <= h[i]) break;
        int tmp = h[p]; h[p] = h[i]; h[i] = tmp;
        i = p;
    }
}

static int pop(void) {
    int top = h[0];
    h[0] = h[--size];
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, s = i;
        if (l < size && h[l] < h[s]) s = l;
        if (r < size && h[r] < h[s]) s = r;
        if (s == i) break;
        int tmp = h[s]; h[s] = h[i]; h[i] = tmp;
        i = s;
    }
    return top;
}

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
    h = malloc(sizeof(int) * (n + 1));
    int *order = malloc(sizeof(int) * (n + 1)), k = 0;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) push(x);
    while (size > 0) {
        int u = pop(); // the smallest free course goes next
        order[k++] = u;
        for (int j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] == 0) push(nb[j]);
    }
    if (k < n) {
        printf("IMPOSSIBLE\n");
        return 0;
    }
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", order[i]);
    printf("\n");
    return 0;
}
