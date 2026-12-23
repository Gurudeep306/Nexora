#include <stdio.h>
#include <string.h>

static int R, C, L, used[8][8];
static char g[8][8], w[16];

static long long dfs(int r, int c, int k) {
    if (r < 0 || c < 0 || r >= R || c >= C || used[r][c] || g[r][c] != w[k]) return 0;
    if (k + 1 == L) return 1;                                       /* one more spelling */
    used[r][c] = 1;
    long long total = dfs(r + 1, c, k + 1) + dfs(r - 1, c, k + 1) +
                      dfs(r, c + 1, k + 1) + dfs(r, c - 1, k + 1);
    used[r][c] = 0;
    return total;
}

int main(void) {
    scanf("%d %d", &R, &C);
    for (int r = 0; r < R; r++) scanf("%s", g[r]);
    scanf("%s", w);
    L = (int)strlen(w);
    long long total = 0;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) total += dfs(r, c, 0);
    printf("%lld\n", total);
    return 0;
}
