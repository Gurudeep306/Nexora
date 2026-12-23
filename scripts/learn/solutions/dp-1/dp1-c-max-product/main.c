#include <stdio.h>

long long mx3(long long a, long long b, long long c) { long long m = a > b ? a : b; return m > c ? m : c; }
long long mn3(long long a, long long b, long long c) { long long m = a < b ? a : b; return m < c ? m : c; }

int main(void) {
    int n;
    scanf("%d", &n);
    long long a[64];
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long hi = a[0], lo = a[0], best = a[0];   /* largest and smallest product ending here */
    for (int i = 1; i < n; i++) {
        long long x = a[i];
        long long nh = mx3(x, hi * x, lo * x), nl = mn3(x, hi * x, lo * x);
        hi = nh; lo = nl;
        if (hi > best) best = hi;
    }
    printf("%lld\n", best);
    return 0;
}
