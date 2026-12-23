#include <stdio.h>

static int g[300][300];
static int sr_[90000], sc_[90000];

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) scanf("%d", &g[r][c]);
    int sr, sc, x;
    scanf("%d %d %d", &sr, &sc, &x);
    int old = g[sr][sc];
    if (old != x) { /* same colour: nothing to do, and filling would never stop */
        const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
        int top = 0;
        g[sr][sc] = x; /* recolouring doubles as the "seen" mark */
        sr_[top] = sr;
        sc_[top++] = sc;
        while (top > 0) {
            top--;
            int r = sr_[top], c = sc_[top];
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] == old) {
                    g[nr][nc] = x;
                    sr_[top] = nr;
                    sc_[top++] = nc;
                }
            }
        }
    }
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) printf("%d%c", g[r][c], c + 1 == C ? '\n' : ' ');
    return 0;
}
