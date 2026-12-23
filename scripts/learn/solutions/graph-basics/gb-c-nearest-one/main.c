#include <stdio.h>

static char g[300][302];
static int dist[90000], q[90000];

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++) scanf("%301s", g[r]);
    int head = 0, tail = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            int i = r * C + c;
            dist[i] = -1;
            if (g[r][c] == '1') { dist[i] = 0; q[tail++] = i; } /* every 1 is a source */
        }
    while (head < tail) {
        int u = q[head++], r = u / C, c = u % C;
        int nb[4], k = 0;
        if (r > 0) nb[k++] = u - C;
        if (r < R - 1) nb[k++] = u + C;
        if (c > 0) nb[k++] = u - 1;
        if (c < C - 1) nb[k++] = u + 1;
        for (int j = 0; j < k; j++)
            if (dist[nb[j]] == -1) { dist[nb[j]] = dist[u] + 1; q[tail++] = nb[j]; }
    }
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) printf("%d%c", dist[r * C + c], c + 1 == C ? '\n' : ' ');
    return 0;
}
