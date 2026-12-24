#include <stdio.h>

static long long a[200005];

int main(void) {
    int n, d;
    if (scanf("%d %d", &n, &d) != 2) return 0;
    for (int t = 0; t < n; t++) {
        scanf("%lld", &a[t]);
        int i = t;
        while (i > 0 && a[(i - 1) / d] > a[i]) {   /* parent in a d-ary heap */
            int p = (i - 1) / d;
            long long tmp = a[i]; a[i] = a[p]; a[p] = tmp;
            i = p;
        }
    }
    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", a[i]);
    printf("\n");
    return 0;
}
