#include <stdio.h>

int main(void) {
    long long n, m, k;
    if (scanf("%lld %lld %lld", &n, &m, &k) != 3) return 0;
    long long lo = 1, hi = n * m;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2, cnt = 0;
        long long top = n < mid ? n : mid;
        for (long long i = 1; i <= top; i++) {
            long long q = mid / i;
            cnt += q < m ? q : m;
        }
        if (cnt >= k) hi = mid; else lo = mid + 1;
    }
    printf("%lld\n", lo);
    return 0;
}
