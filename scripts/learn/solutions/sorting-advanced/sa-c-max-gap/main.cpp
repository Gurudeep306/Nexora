#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    long long lo = *min_element(a.begin(), a.end()), hi = *max_element(a.begin(), a.end());
    if (lo == hi) { puts("0"); return 0; }
    int B = n;                    // bucket b holds x with b <= (x - lo)(n - 1)/(hi - lo) < b + 1
    vector<long long> bmin(B, LLONG_MAX), bmax(B, LLONG_MIN);
    for (long long x : a) {
        int b = (int)((x - lo) * (n - 1) / (hi - lo));
        bmin[b] = min(bmin[b], x);
        bmax[b] = max(bmax[b], x);
    }
    long long best = 0, prev = lo;
    for (int b = 0; b < B; b++) {
        if (bmin[b] == LLONG_MAX) continue;
        best = max(best, bmin[b] - prev);
        prev = bmax[b];
    }
    printf("%lld\n", best);
}
