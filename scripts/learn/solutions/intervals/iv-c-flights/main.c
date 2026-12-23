#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    long long *d = calloc(n + 2, sizeof(long long));
    for (int i = 0; i < k; i++) {
        int a, b, c;
        scanf("%d %d %d", &a, &b, &c);
        d[a] += c;
        d[b + 1] -= c;
    }
    long long run = 0;
    for (int i = 1; i <= n; i++) {
        run += d[i];
        printf("%lld%c", run, i < n ? ' ' : '\n');
    }
    free(d);
    return 0;
}
