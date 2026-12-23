#include <stdio.h>

static char g[500][502];
static int q[250000];

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++) scanf("%501s", g[r]);
    int head = 0, tail = 0, fresh = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] == '2') q[tail++] = r * C + c; /* every rotten orange starts at minute 0 */
            else if (g[r][c] == '1') fresh++;
        }
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    int minutes = 0;
    while (head < tail && fresh > 0) {
        minutes++; /* one ring of the BFS = one minute */
        int end = tail;
        while (head < end) {
            int u = q[head++], r = u / C, c = u % C;
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] == '1') {
                    g[nr][nc] = '2';
                    fresh--;
                    q[tail++] = nr * C + nc;
                }
            }
        }
    }
    printf("%d\n", fresh == 0 ? minutes : -1);
    return 0;
}
