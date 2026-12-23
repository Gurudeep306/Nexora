#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char s[32], res[100][20];
static int L, cnt = 0, cut[4], clen[4];

static int ok(int i, int len) {
    if (len > 1 && s[i] == '0') return 0;         /* leading zero */
    int v = 0;
    for (int k = 0; k < len; k++) v = v * 10 + (s[i + k] - '0');
    return v <= 255;
}

static void go(int i, int k) {
    if (k == 4) {
        if (i != L) return;
        int p = 0;
        for (int j = 0; j < 4; j++) {
            if (j) res[cnt][p++] = '.';
            memcpy(res[cnt] + p, s + cut[j], clen[j]); p += clen[j];
        }
        res[cnt][p] = '\0'; cnt++;
        return;
    }
    for (int len = 1; len <= 3 && i + len <= L; len++) {
        if (!ok(i, len)) continue;                /* refuse a bad part at once */
        cut[k] = i; clen[k] = len;
        go(i + len, k + 1);
    }
}

static int cmp(const void* a, const void* b) { return strcmp((const char*)a, (const char*)b); }

int main(void) {
    scanf("%s", s);
    L = (int)strlen(s);
    if (L <= 12) go(0, 0);
    qsort(res, cnt, sizeof res[0], cmp);
    printf("%d\n", cnt);
    for (int i = 0; i < cnt; i++) puts(res[i]);
    return 0;
}
