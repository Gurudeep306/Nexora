#include <stdio.h>
#include <stdlib.h>

#define B 30
static int a[100005], qs[100005][3], ans[100005];
static int nxt[30 * 100000 + 2][2];

static int byValue(const void *u, const void *v) { int x = *(const int *)u, y = *(const int *)v; return (x > y) - (x < y); }

int main(void) {
    int n, q, size = 1;
    scanf("%d %d", &n, &q);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), byValue);
    for (int i = 0; i < q; i++) { scanf("%d %d", &qs[i][1], &qs[i][0]); qs[i][2] = i; }   /* m, x, position */
    qsort(qs, q, sizeof qs[0], byValue);       /* compares the first field, m */
    int k = 0;
    for (int t = 0; t < q; t++) {
        int m = qs[t][0], x = qs[t][1];
        for (; k < n && a[k] <= m; k++) {       /* these entries are now allowed */
            int cur = 0;
            for (int b = B - 1; b >= 0; b--) {
                int bit = a[k] >> b & 1;
                if (!nxt[cur][bit]) nxt[cur][bit] = size++;
                cur = nxt[cur][bit];
            }
        }
        if (!k) { ans[qs[t][2]] = -1; continue; }   /* nothing is at most m */
        int cur = 0, r = 0;
        for (int b = B - 1; b >= 0; b--) {
            int want = !(x >> b & 1);
            if (nxt[cur][want]) { cur = nxt[cur][want]; r |= 1 << b; }
            else cur = nxt[cur][!want];
        }
        ans[qs[t][2]] = r;
    }
    for (int i = 0; i < q; i++) printf("%d\n", ans[i]);
    return 0;
}
