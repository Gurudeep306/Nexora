#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<int> p(n);
    for (auto& x : p) scanf("%d", &x);
    sort(p.begin(), p.end());
    auto fits = [&](int g) {
        int cnt = 1, last = p[0];
        for (int x : p) if (x - last >= g) { cnt++; last = x; }
        return cnt >= k;
    };
    int lo = 1, hi = p[n - 1] - p[0];
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        if (fits(mid)) lo = mid; else hi = mid - 1;
    }
    printf("%d\n", lo);
}
