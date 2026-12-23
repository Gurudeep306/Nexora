#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long s;
        scanf("%lld", &s);
        long long lo = 0, hi = 2000000000LL;
        while (lo < hi) {
            long long mid = lo + (hi - lo) / 2;
            if (mid * (mid + 1) / 2 >= s) hi = mid;
            else lo = mid + 1;
        }
        printf("%lld\n", lo);
    }
}
