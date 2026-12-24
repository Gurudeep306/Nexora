#include <stdio.h>
#include <string.h>

static int nxt[200005][26];
static char isEnd[200005], w[1100];

int main(void) {
    int n, m, size = 1;
    scanf("%d %d", &n, &m);
    for (int i = 0; i < n; i++) {
        scanf("%1099s", w);
        int cur = 0;
        for (int k = 0; w[k]; k++) {
            int c = w[k] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;
            cur = nxt[cur][c];
        }
        isEnd[cur] = 1;
    }
    for (int j = 0; j < m; j++) {
        scanf("%1099s", w);
        int len = strlen(w), keep = len, cur = 0;
        for (int i = 0; i < len; i++) {
            cur = nxt[cur][w[i] - 'a'];
            if (!cur) break;                    /* no root continues: keep the word */
            if (isEnd[cur]) { keep = i + 1; break; }   /* the shortest root */
        }
        w[keep] = 0;
        printf(j ? " %s" : "%s", w);
    }
    putchar('\n');
    return 0;
}
