#include <stdio.h>
#include <string.h>

static int nxt[200005][26];
static char isEnd[200005], path[64], best[64];
static int bestLen = 0;

static void dfs(int node, int depth) {
    if (depth > bestLen) {                      /* strictly deeper only: ties keep the smaller word */
        bestLen = depth;
        memcpy(best, path, depth);
        best[depth] = 0;
    }
    for (int c = 0; c < 26; c++) {
        int ch = nxt[node][c];
        if (ch && isEnd[ch]) {                  /* every step must itself be a word */
            path[depth] = 'a' + c;
            dfs(ch, depth + 1);
        }
    }
}

int main(void) {
    int n, size = 1;
    char w[64];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%63s", w);
        int cur = 0;
        for (int k = 0; w[k]; k++) {
            int c = w[k] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;
            cur = nxt[cur][c];
        }
        isEnd[cur] = 1;
    }
    dfs(0, 0);
    puts(best);
    return 0;
}
