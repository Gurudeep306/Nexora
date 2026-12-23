#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n, m, k;
    scanf("%lld %lld %lld", &n, &m, &k);
    long long lo = 1, hi = n * m;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2, cnt = 0;
        for (long long i = 1; i <= min(n, mid); i++) cnt += min(m, mid / i);
        if (cnt >= k) hi = mid; else lo = mid + 1;
    }
    printf("%lld\n", lo);
}
