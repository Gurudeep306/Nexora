#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long x;
        scanf("%lld", &x);
        long long lo = 0, hi = 1000000;
        while (lo < hi) {
            long long mid = lo + (hi - lo + 1) / 2;
            if (mid * mid * mid <= x) lo = mid;
            else hi = mid - 1;
        }
        printf("%lld\n", lo);
    }
}
