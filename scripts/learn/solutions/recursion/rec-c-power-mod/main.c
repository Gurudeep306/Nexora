#include <stdio.h>
#define MOD 1000000007LL

long long pw(long long x, long long n) {
    if (n == 0) return 1;                   /* base case */
    long long h = pw(x, n / 2);             /* ONE call, used twice */
    long long r = h * h % MOD;
    return (n % 2) ? r * x % MOD : r;
}

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long x, n;
        scanf("%lld %lld", &x, &n);
        printf("%lld\n", pw(x % MOD, n));
    }
    return 0;
}
