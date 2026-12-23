#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    char *g = malloc(R * C + 1), row[600];
    for (int r = 0; r < R; r++) { scanf("%599s", row); for (int c = 0; c < C; c++) g[r * C + c] = row[c]; }
    int *dist = malloc(sizeof(int) * R * C), *q = malloc(sizeof(int) * R * C);
    int head = 0, tail = 0, ans = -1;
    for (int i = 0; i < R * C; i++) { dist[i] = -1; if (g[i] == 'S') { dist[i] = 0; q[tail++] = i; } }
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (head < tail) {
        int cell = q[head++], r = cell / C, c = cell % C;
        if (g[cell] == 'E') { ans = dist[cell]; break; }             /* first time = fewest steps */
        for (int d = 0; d < 4; d++) {
            int x = r + dr[d], y = c + dc[d];
            if (x >= 0 && x < R && y >= 0 && y < C && g[x * C + y] != '#' && dist[x * C + y] < 0) {
                dist[x * C + y] = dist[cell] + 1;                     /* mark when pushed */
                q[tail++] = x * C + y;
            }
        }
    }
    printf("%d\n", ans);
    free(g); free(dist); free(q);
    return 0;
}
