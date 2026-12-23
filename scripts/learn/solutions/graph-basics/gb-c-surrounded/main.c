#include <stdio.h>
#include <string.h>

static char g[500][502], out[500][502];
static int st[250000];

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++) {
        scanf("%501s", g[r]);
        memset(out[r], 'X', C); /* 'O' in out = safe */
        out[r][C] = '\0';
    }
    int top = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            /* every O on the border escapes, and so does everything it can reach */
            if ((r == 0 || r == R - 1 || c == 0 || c == C - 1) && g[r][c] == 'O') {
                out[r][c] = 'O';
                st[top++] = r * C + c;
            }
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    while (top > 0) {
        int cur = st[--top], y = cur / C, x = cur % C;
        for (int k = 0; k < 4; k++) {
            int ny = y + dr[k], nx = x + dc[k];
            if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx] == 'O' && out[ny][nx] == 'X') {
                out[ny][nx] = 'O';
                st[top++] = ny * C + nx;
            }
        }
    }
    for (int r = 0; r < R; r++) puts(out[r]);
    return 0;
}
