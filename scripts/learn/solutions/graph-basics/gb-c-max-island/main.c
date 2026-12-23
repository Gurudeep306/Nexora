#include <stdio.h>

static char g[500][502];
static int st[250000];

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++) scanf("%501s", g[r]);
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    int best = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] != '1') continue;
            int top = 0, area = 0;
            g[r][c] = '0';
            st[top++] = r * C + c;
            while (top > 0) {
                int cur = st[--top], y = cur / C, x = cur % C;
                area++; /* each cell counted once, when popped */
                for (int k = 0; k < 4; k++) {
                    int ny = y + dr[k], nx = x + dc[k];
                    if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx] == '1') {
                        g[ny][nx] = '0';
                        st[top++] = ny * C + nx;
                    }
                }
            }
            if (area > best) best = area;
        }
    printf("%d\n", best);
    return 0;
}
