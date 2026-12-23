#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long T;
    if (scanf("%d %lld", &n, &T) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int lo = 0, hi = n - 1;
    long long cnt = 0;
    while (lo < hi) {
        long long s = a[lo] + a[hi];
        if (s < T) lo++;
        else if (s > T) hi--;
        else if (a[lo] == a[hi]) { long long k = hi - lo + 1; cnt += k * (k - 1) / 2; break; }
        else {
            int l2 = lo, h2 = hi;
            while (a[l2] == a[lo]) l2++;
            while (a[h2] == a[hi]) h2--;
            cnt += (long long)(l2 - lo) * (hi - h2);
            lo = l2; hi = h2;
        }
    }
    printf("%lld\n", cnt);
    return 0;
}
