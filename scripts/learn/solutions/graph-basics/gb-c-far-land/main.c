#include <stdio.h>

static char g[300][302];
static int dist[90000], q[90000];

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++) scanf("%301s", g[r]);
    int head = 0, tail = 0, N = R * C;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            int i = r * C + c;
            dist[i] = -1;
            if (g[r][c] == '1') { dist[i] = 0; q[tail++] = i; } /* all land starts together */
        }
    if (tail == 0 || tail == N) { printf("-1\n"); return 0; }
    while (head < tail) {
        int u = q[head++], r = u / C, c = u % C;
        if (r > 0 && dist[u - C] == -1) { dist[u - C] = dist[u] + 1; q[tail++] = u - C; }
        if (r < R - 1 && dist[u + C] == -1) { dist[u + C] = dist[u] + 1; q[tail++] = u + C; }
        if (c > 0 && dist[u - 1] == -1) { dist[u - 1] = dist[u] + 1; q[tail++] = u - 1; }
        if (c < C - 1 && dist[u + 1] == -1) { dist[u + 1] = dist[u] + 1; q[tail++] = u + 1; }
    }
    printf("%d\n", dist[q[tail - 1]]); /* the last cell reached is the farthest from land */
    return 0;
}
