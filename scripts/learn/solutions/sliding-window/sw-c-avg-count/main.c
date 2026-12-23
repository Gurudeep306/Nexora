#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    long long t;
    if (scanf("%d %d %lld", &n, &k, &t) != 3) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long need = (long long)k * t, s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    int cnt = s >= need;
    for (int r = k; r < n; r++) {
        s += a[r] - a[r - k];
        cnt += s >= need;
    }
    printf("%d\n", cnt);
    return 0;
}
