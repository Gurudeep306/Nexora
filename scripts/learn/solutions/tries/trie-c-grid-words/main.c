#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int R, C, nfound;
static char g[12][16], words[30005][16];
static int nxt[300005][26], wordAt[300005], kids[300005], found[30005];

static void dfs(int r, int c, int node) {
    if (r < 0 || c < 0 || r >= R || c >= C || g[r][c] == '#') return;
    int ch = g[r][c] - 'a';
    int child = nxt[node][ch];
    if (!child) return;                         /* no word continues this path */
    if (wordAt[child] >= 0) { found[nfound++] = wordAt[child]; wordAt[child] = -1; }
    g[r][c] = '#';
    dfs(r + 1, c, child); dfs(r - 1, c, child); dfs(r, c + 1, child); dfs(r, c - 1, child);
    g[r][c] = 'a' + ch;
    if (!kids[child] && wordAt[child] < 0) { nxt[node][ch] = 0; kids[node]--; }   /* prune */
}

static int cmp(const void *a, const void *b) { return strcmp(words[*(const int *)a], words[*(const int *)b]); }

int main(void) {
    int n, size = 1;
    scanf("%d %d", &R, &C);
    for (int r = 0; r < R; r++) scanf("%15s", g[r]);
    scanf("%d", &n);
    memset(wordAt, -1, sizeof wordAt);
    for (int i = 0; i < n; i++) {
        scanf("%15s", words[i]);
        int cur = 0;
        for (int k = 0; words[i][k]; k++) {
            int c = words[i][k] - 'a';
            if (!nxt[cur][c]) { nxt[cur][c] = size++; kids[cur]++; }
            cur = nxt[cur][c];
        }
        wordAt[cur] = i;
    }
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) dfs(r, c, 0);
    qsort(found, nfound, sizeof(int), cmp);
    if (!nfound) puts("-");
    for (int i = 0; i < nfound; i++) puts(words[found[i]]);
    return 0;
}
