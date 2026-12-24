#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int nxt[100005][26], res[10005];
static char isEnd[100005], w[10005][32];

static int cmp(const void *a, const void *b) { return strcmp(w[*(const int *)a], w[*(const int *)b]); }

int main(void) {
    int n, size = 1, cnt = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%31s", w[i]);
        int cur = 0;
        for (int k = 0; w[i][k]; k++) {
            int c = w[i][k] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;
            cur = nxt[cur][c];
        }
        isEnd[cur] = 1;
    }
    for (int t = 0; t < n; t++) {
        char *s = w[t];
        int m = strlen(s);
        char ok[32] = {1};
        for (int i = 0; i < m; i++) {
            if (!ok[i]) continue;
            int cur = 0;
            for (int j = i; j < m; j++) {
                cur = nxt[cur][s[j] - 'a'];
                if (!cur) break;
                if (isEnd[cur] && !(i == 0 && j + 1 == m)) ok[j + 1] = 1;   /* never the whole word */
            }
        }
        if (ok[m]) res[cnt++] = t;
    }
    qsort(res, cnt, sizeof(int), cmp);
    if (!cnt) puts("-");
    for (int i = 0; i < cnt; i++) puts(w[res[i]]);
    return 0;
}
