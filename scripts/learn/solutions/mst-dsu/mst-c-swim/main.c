#include <stdio.h>
#include <stdlib.h>

static int *parent, *h;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

static int by_h(const void *a, const void *b) {
    int x = h[*(const int *)a], y = h[*(const int *)b];
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int N = n * n;
    h = malloc(N * sizeof(int));
    int *order = malloc(N * sizeof(int));
    for (int i = 0; i < N; i++) { if (scanf("%d", &h[i]) != 1) return 0; order[i] = i; }
    qsort(order, N, sizeof(int), by_h);
    parent = malloc(N * sizeof(int));
    for (int i = 0; i < N; i++) parent[i] = i;
    char *on = calloc(N, 1);
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    int ans = h[0];
    for (int k = 0; k < N; k++) { /* the water reaches cells by height */
        int x = order[k], r = x / n, c = x % n;
        on[x] = 1;
        for (int d = 0; d < 4; d++) {
            int rr = r + dr[d], cc = c + dc[d];
            if (rr < 0 || rr >= n || cc < 0 || cc >= n || !on[rr * n + cc]) continue;
            int a = find(x), b = find(rr * n + cc);
            if (a != b) parent[a] = b;
        }
        if (on[0] && on[N - 1] && find(0) == find(N - 1)) { ans = h[x]; break; }
    }
    printf("%d\n", ans);
    return 0;
}
