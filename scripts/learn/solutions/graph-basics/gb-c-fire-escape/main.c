#include <stdio.h>
#include <string.h>

static char g[90001], row[302];
static int fire[90000], me[90000], q[90000];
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
    const int N = R * C, INF = 1 << 30;
    int head = 0, tail = 0, a = 0, nb[4];
    for (int i = 0; i < N; i++) {
        fire[i] = INF;
        me[i] = -1;
        if (g[i] == 'F') { fire[i] = 0; q[tail++] = i; } /* every fire starts together */
        if (g[i] == 'A') a = i;
    }
    while (head < tail) {
        int u = q[head++], k = nbrs(u, nb);
        for (int j = 0; j < k; j++)
            if (g[nb[j]] != '#' && fire[nb[j]] == INF) { fire[nb[j]] = fire[u] + 1; q[tail++] = nb[j]; }
    }
    head = tail = 0;
    me[a] = 0;
    q[tail++] = a;
    while (head < tail) {
        int u = q[head++], r = u / C, c = u % C;
        if (r == 0 || r == R - 1 || c == 0 || c == C - 1) { printf("%d\n", me[u] + 1); return 0; } /* step off */
        int k = nbrs(u, nb);
        for (int j = 0; j < k; j++) {
            int v = nb[j];
            if (g[v] != '#' && me[v] == -1 && me[u] + 1 < fire[v]) { me[v] = me[u] + 1; q[tail++] = v; } /* before fire */
        }
    }
    printf("-1\n");
    return 0;
}
