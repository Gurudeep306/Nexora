#include <stdio.h>
#include <string.h>

static int nxt[200005][26];
static char isEnd[200005], path[1100], typed[1100];
static int found;

static void dfs(int node, int len) {
    if (found == 3) return;
    if (isEnd[node]) {
        path[len] = 0;
        printf(found ? " %s" : "%s", path);
        found++;
    }
    for (int c = 0; c < 26 && found < 3; c++)
        if (nxt[node][c]) {
            path[len] = 'a' + c;
            dfs(nxt[node][c], len + 1);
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
    scanf("%1099s", typed);
    int cur = 0;                                /* -1 once the typed text has no node */
    for (int i = 0; typed[i]; i++) {
        if (cur >= 0) cur = nxt[cur][typed[i] - 'a'] ? nxt[cur][typed[i] - 'a'] : -1;
        if (cur < 0) { puts("-"); continue; }
        memcpy(path, typed, i + 1);
        found = 0;
        dfs(cur, i + 1);
        putchar('\n');
    }
    return 0;
}
