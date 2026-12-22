#include <stdio.h>

static char g[500][502];
static int dist[500][500];
static int q[250000];

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++) scanf("%501s", g[r]);
    int head = 0, tail = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            dist[r][c] = -1;
            if (g[r][c] == 'S') { dist[r][c] = 0; q[tail++] = r * C + c; }
        }
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    while (head < tail) {
        int u = q[head++], r = u / C, c = u % C;
        if (g[r][c] == 'E') { printf("%d\n", dist[r][c]); return 0; } /* first time E leaves = fewest moves */
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] != '#' && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                q[tail++] = nr * C + nc;
            }
        }
    }
    printf("-1\n");
    return 0;
}
