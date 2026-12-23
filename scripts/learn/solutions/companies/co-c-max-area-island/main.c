#include <stdio.h>

static char g[505][505];
static int stack[250005];

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    for (int i = 0; i < r; i++) scanf("%504s", g[i]);
    int dx[4] = {1, -1, 0, 0}, dy[4] = {0, 0, 1, -1}, best = 0;
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) {
            if (g[i][j] != '1') continue;
            int top = 0, size = 0;
            g[i][j] = '0'; stack[top++] = i * c + j;     /* sink when pushed: counted once */
            while (top > 0) {                            /* an explicit stack: no deep recursion */
                int cell = stack[--top], x = cell / c, y = cell % c;
                size++;
                for (int d = 0; d < 4; d++) {
                    int nx = x + dx[d], ny = y + dy[d];
                    if (nx >= 0 && nx < r && ny >= 0 && ny < c && g[nx][ny] == '1') { g[nx][ny] = '0'; stack[top++] = nx * c + ny; }
                }
            }
            if (size > best) best = size;
        }
    printf("%d\n", best);
    return 0;
}
