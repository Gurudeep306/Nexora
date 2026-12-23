#include <bits/stdc++.h>
using namespace std;
const long long MOD = 1000000007LL;

long long pw(long long x, long long n) {
    if (n == 0) return 1;                   // base case
    long long h = pw(x, n / 2);             // ONE call, used twice
    long long r = h * h % MOD;
    return (n % 2) ? r * x % MOD : r;
}

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long x, n;
        scanf("%lld %lld", &x, &n);
        printf("%lld\n", pw(x % MOD, n));
    }
}
