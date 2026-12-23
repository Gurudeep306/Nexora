#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char s[32], words[12][32], res[2100][48];
static int n, m, can[32], isw[32][32], cut[32], np = 0, cnt = 0;

static void go(int i) {
    if (i == n) {
        int p = 0, prev = 0;
        for (int k = 0; k < np; k++) {
            if (k) res[cnt][p++] = ' ';
            memcpy(res[cnt] + p, s + prev, cut[k] - prev); p += cut[k] - prev; prev = cut[k];
        }
        res[cnt][p] = '\0'; cnt++;
        return;
    }
    for (int j = i + 1; j <= n; j++) {
        if (!can[j] || !isw[i][j]) continue;      /* only steps that can finish */
        cut[np++] = j;
        go(j);
        np--;
    }
}

static int cmp(const void* a, const void* b) { return strcmp((const char*)a, (const char*)b); }

int main(void) {
    scanf("%s %d", s, &m);
    for (int i = 0; i < m; i++) scanf("%s", words[i]);
    n = (int)strlen(s);
    for (int i = 0; i < n; i++)                   /* isw[i][j]: s[i..j) is a word */
        for (int w = 0; w < m; w++) {
            int L = (int)strlen(words[w]);
            if (i + L <= n && strncmp(s + i, words[w], L) == 0) isw[i][i + L] = 1;
        }
    can[n] = 1;
    for (int i = n - 1; i >= 0; i--)
        for (int j = i + 1; j <= n && !can[i]; j++)
            if (can[j] && isw[i][j]) can[i] = 1;
    go(0);
    qsort(res, cnt, sizeof res[0], cmp);
    printf("%d\n", cnt);
    for (int i = 0; i < cnt; i++) puts(res[i]);
    return 0;
}
