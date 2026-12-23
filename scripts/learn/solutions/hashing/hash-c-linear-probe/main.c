#include <stdio.h>

static long long t[2005];

int main(void) {
    int m, n;
    if (scanf("%d %d", &m, &n) != 2) return 0;
    for (int i = 0; i < m; i++) t[i] = -1;
    for (int i = 0; i < n; i++) {
        long long k;
        scanf("%lld", &k);
        int p = (int)(k % m);
        while (t[p] != -1) p = (p + 1) % m;
        t[p] = k;
    }
    for (int i = 0; i < m; i++) printf("%lld%c", t[i], i + 1 < m ? ' ' : '\n');
    return 0;
}
