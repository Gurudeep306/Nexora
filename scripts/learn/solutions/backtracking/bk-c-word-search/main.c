#include <stdio.h>
#include <string.h>

static int R, C, L, used[8][8];
static char g[8][8], w[16];

static int dfs(int r, int c, int k) {
    if (r < 0 || c < 0 || r >= R || c >= C || used[r][c] || g[r][c] != w[k]) return 0;
    if (k + 1 == L) return 1;
    used[r][c] = 1;                                               /* choose */
    int ok = dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) ||
             dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1);        /* explore */
    used[r][c] = 0;                                               /* un-choose */
    return ok;
}

int main(void) {
    int have[26] = {0}, need[26] = {0};
    scanf("%d %d", &R, &C);
    for (int r = 0; r < R; r++) scanf("%s", g[r]);
    scanf("%s", w);
    L = (int)strlen(w);
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) have[g[r][c] - 'a']++;
    for (int i = 0; i < L; i++) need[w[i] - 'a']++;
    for (int i = 0; i < 26; i++) if (need[i] > have[i]) { puts("NO"); return 0; }   /* quick reject */
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            if (dfs(r, c, 0)) { puts("YES"); return 0; }
    puts("NO");
    return 0;
}
