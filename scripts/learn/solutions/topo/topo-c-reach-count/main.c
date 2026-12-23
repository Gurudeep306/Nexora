#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>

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
    int *order = malloc(sizeof(int) * (n + 1)), tail = 0;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) order[tail++] = x;
    for (int h = 0; h < tail; h++) {
        int u = order[h];
        for (int j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] == 0) order[tail++] = nb[j];
    }
    int W = (n >> 6) + 1; // 64-bit words per bitset
    uint64_t *bits = calloc((size_t)(n + 1) * W, sizeof(uint64_t));
    int *ans = calloc(n + 1, sizeof(int));
    for (int k = tail - 1; k >= 0; k--) { // everything u points to is already done
        int u = order[k];
        uint64_t *bu = bits + (size_t)u * W;
        for (int j = start[u]; j < start[u + 1]; j++) {
            int v = nb[j];
            uint64_t *bv = bits + (size_t)v * W;
            for (int w = 0; w < W; w++) bu[w] |= bv[w];
            bu[v >> 6] |= 1ULL << (v & 63);
        }
        int c = 0;
        for (int w = 0; w < W; w++) c += __builtin_popcountll(bu[w]);
        ans[u] = c;
    }
    for (int u = 1; u <= n; u++) printf(u < n ? "%d " : "%d\n", ans[u]);
    return 0;
}
