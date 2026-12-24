#include <stdio.h>

static long long a[200005];
static int sw[200005];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int t = 0; t < n; t++) {
        scanf("%lld", &a[t]);
        int i = t, s = 0;
        while (i > 0 && a[(i - 1) / 2] > a[i]) {       /* sift up */
            int p = (i - 1) / 2;
            long long tmp = a[i]; a[i] = a[p]; a[p] = tmp;
            i = p;
            s++;
        }
        sw[t] = s;
    }
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", sw[i]);
    printf("\n");
    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", a[i]);
    printf("\n");
    return 0;
}
