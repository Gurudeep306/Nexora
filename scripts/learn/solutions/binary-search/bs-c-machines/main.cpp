#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long p;
    scanf("%d %lld", &n, &p);
    vector<long long> t(n);
    for (auto& x : t) scanf("%lld", &x);
    long long lo = 1, hi = *min_element(t.begin(), t.end()) * p;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2, made = 0;
        for (long long x : t) { made += mid / x; if (made >= p) break; }
        if (made >= p) hi = mid; else lo = mid + 1;
    }
    printf("%lld\n", lo);
}
