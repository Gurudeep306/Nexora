#include <stdio.h>
#include <stdlib.h>

static char g[505][505];

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++) scanf("%504s", g[r]);
    char *seen = calloc(R * C, 1);
    int *st = malloc(R * C * sizeof *st);
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1}, islands = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] != '#' || seen[r * C + c]) continue;
            islands++;                                  /* a new island: flood it */
            int top = 0;
            seen[r * C + c] = 1;
            st[top++] = r * C + c;
            while (top > 0) {
                int cell = st[--top], x = cell / C, y = cell % C;
                for (int k = 0; k < 4; k++) {
                    int nx = x + dr[k], ny = y + dc[k];
                    if (nx < 0 || ny < 0 || nx >= R || ny >= C) continue;
                    if (g[nx][ny] != '#' || seen[nx * C + ny]) continue;
                    seen[nx * C + ny] = 1;              /* mark when pushed */
                    st[top++] = nx * C + ny;
                }
            }
        }
    printf("%d\n", islands);
    free(seen); free(st);
    return 0;
}
