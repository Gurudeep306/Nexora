#include <stdio.h>
#include <string.h>

static char g[505][505];
static int dist[250005], q[250005];

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    for (int i = 0; i < r; i++) scanf("%504s", g[i]);
    memset(dist, -1, sizeof(int) * r * c);
    int head = 0, tail = 0;
    for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) if (g[i][j] == 'S') { dist[i * c + j] = 0; q[tail++] = i * c + j; }
    int dx[4] = {1, -1, 0, 0}, dy[4] = {0, 0, 1, -1};
    while (head < tail) {
        int cell = q[head++], x = cell / c, y = cell % c;
        if (g[x][y] == 'T') { printf("%d\n", dist[cell]); return 0; }   /* first arrival is the shortest */
        for (int d = 0; d < 4; d++) {
            int nx = x + dx[d], ny = y + dy[d];
            if (nx < 0 || nx >= r || ny < 0 || ny >= c || g[nx][ny] == '#' || dist[nx * c + ny] >= 0) continue;
            dist[nx * c + ny] = dist[cell] + 1;                          /* mark when pushed */
            q[tail++] = nx * c + ny;
        }
    }
    printf("-1\n");
    return 0;
}
