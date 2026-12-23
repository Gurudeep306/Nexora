#include <stdio.h>
#include <string.h>

static char g[90001], row[302];
static int dist[90000], q[90000], st[90000];
static int R, C;

static int nbrs(int u, int out[4]) {
    int r = u / C, c = u % C, k = 0;
    if (r > 0) out[k++] = u - C;
    if (r < R - 1) out[k++] = u + C;
    if (c > 0) out[k++] = u - 1;
    if (c < C - 1) out[k++] = u + 1;
    return k;
}

int main(void) {
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++) {
        scanf("%301s", row);
        memcpy(g + r * C, row, C); /* cell (r, c) at index r * C + c */
    }
    int N = R * C, first = -1;
    for (int i = 0; i < N; i++) {
        dist[i] = -1;
        if (first < 0 && g[i] == '1') first = i;
    }
    int head = 0, tail = 0, top = 0, nb[4];
    dist[first] = 0;
    q[tail++] = first;
    st[top++] = first;
    while (top > 0) { /* phase 1: flood the first island; all of it starts at distance 0 */
        int u = st[--top], k = nbrs(u, nb);
        for (int j = 0; j < k; j++)
            if (g[nb[j]] == '1' && dist[nb[j]] == -1) { dist[nb[j]] = 0; q[tail++] = nb[j]; st[top++] = nb[j]; }
    }
    while (head < tail) { /* phase 2: multi-source BFS through the water */
        int u = q[head++], k = nbrs(u, nb);
        for (int j = 0; j < k; j++) {
            int v = nb[j];
            if (dist[v] != -1) continue;
            if (g[v] == '1') { printf("%d\n", dist[u]); return 0; } /* land not in the first island */
            dist[v] = dist[u] + 1;
            q[tail++] = v;
        }
    }
    printf("-1\n");
    return 0;
}
