#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int cnt[26];

static int cmp(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    if (cnt[x] != cnt[y]) return cnt[y] - cnt[x];
    return x - y;
}

static char w[1000005];

int main(void) {
    if (scanf("%1000000s", w) != 1) return 0;
    int n = strlen(w);
    for (int i = 0; i < n; i++) cnt[w[i] - 'a']++;
    int order[26], m = 0;
    for (int c = 0; c < 26; c++) if (cnt[c]) order[m++] = c;
    qsort(order, m, sizeof(int), cmp);
    char *out = malloc(n + 1);
    int k = 0;
    for (int i = 0; i < m; i++) for (int r = 0; r < cnt[order[i]]; r++) out[k++] = 'a' + order[i];
    out[k] = 0;
    puts(out);
    return 0;
}
