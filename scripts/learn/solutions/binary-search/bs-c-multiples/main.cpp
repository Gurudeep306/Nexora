#include <bits/stdc++.h>
using namespace std;

int main() {
    long long a, b, k;
    scanf("%lld %lld %lld", &a, &b, &k);
    long long l = a / __gcd(a, b) * b;
    long long lo = 1, hi = k * min(a, b);
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (mid / a + mid / b - mid / l >= k) hi = mid;
        else lo = mid + 1;
    }
    printf("%lld\n", lo);
}
