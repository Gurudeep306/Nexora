#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> L(n), R(n);
    for (int i = 0; i < n; i++) {
        long long p, r;
        scanf("%lld %lld", &p, &r);
        L[i] = p - r;
        R[i] = p + r;
    }
    sort(L.begin(), L.end());
    sort(R.begin(), R.end());
    int cnt = 0, best = 0, j = 0;
    long long at = L[0];
    for (long long x : L) {
        while (R[j] < x) { j++; cnt--; }
        if (++cnt > best) { best = cnt; at = x; }
    }
    printf("%d %lld\n", best, at);
}
