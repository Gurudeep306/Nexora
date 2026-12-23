#include <stdio.h>

static char g[505][505];
static char seen[505][505];
static int stack[250005];

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    for (int i = 0; i < r; i++) scanf("%504s", g[i]);
    int dx[4] = {1, -1, 0, 0}, dy[4] = {0, 0, 1, -1}, cnt = 0;
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) {
            if (seen[i][j]) continue;
            cnt++;                                         /* a new region starts here */
            int top = 0;
            seen[i][j] = 1; stack[top++] = i * c + j;      /* an explicit stack: no deep recursion */
            while (top > 0) {
                int cell = stack[--top], x = cell / c, y = cell % c;
                for (int d = 0; d < 4; d++) {
                    int nx = x + dx[d], ny = y + dy[d];
                    if (nx < 0 || nx >= r || ny < 0 || ny >= c) continue;
                    if (!seen[nx][ny] && g[nx][ny] == g[x][y]) { seen[nx][ny] = 1; stack[top++] = nx * c + ny; }   /* same letter */
                }
            }
        }
    printf("%d\n", cnt);
    return 0;
}
