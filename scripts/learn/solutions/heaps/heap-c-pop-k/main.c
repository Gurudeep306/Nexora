#include <stdio.h>

static long long a[200005];

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int m = n;
    for (int t = 0; t < k; t++) {
        printf(t ? " %lld" : "%lld", a[0]);
        a[0] = a[--m];                            /* the last leaf fills the hole */
        int i = 0;
        for (;;) {                                /* sift down */
            int c = 2 * i + 1;
            if (c >= m) break;
            if (c + 1 < m && a[c + 1] < a[c]) c++;
            if (!(a[c] < a[i])) break;
            long long tmp = a[i]; a[i] = a[c]; a[c] = tmp;
            i = c;
        }
    }
    printf("\n");
    if (m == 0) printf("EMPTY");
    for (int i = 0; i < m; i++) printf(i ? " %lld" : "%lld", a[i]);
    printf("\n");
    return 0;
}
