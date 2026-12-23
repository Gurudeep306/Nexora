#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<int> a(n);
    for (auto& x : a) scanf("%d", &x);
    int V = *max_element(a.begin(), a.end()) + 1;
    vector<int> L(q), R(q), order(q);
    for (int i = 0; i < q; i++) { scanf("%d %d", &L[i], &R[i]); L[i]--; R[i]--; }
    int B = 1;
    while (B * B < n) B++;
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int x, int y) {
        int bx = L[x] / B, by = L[y] / B;
        if (bx != by) return bx < by;
        return (bx & 1) ? R[x] > R[y] : R[x] < R[y];   // odd blocks sweep r downwards
    });
    vector<int> cnt(V + 1, 0);
    long long cur = 0;                                    // (k + 1)² − k² = 2k + 1, so a copy of x changes the power by (2k + 1)·x
    auto add = [&](int i) { int x = a[i]; cur += (2LL * cnt[x] + 1) * x; cnt[x]++; };
    auto remove = [&](int i) { int x = a[i]; cnt[x]--; cur -= (2LL * cnt[x] + 1) * x; };
    vector<long long> ans(q);
    int curL = 0, curR = -1;
    for (int id : order) {
        while (curR < R[id]) add(++curR);           // grow first ...
        while (curL > L[id]) add(--curL);
        while (curR > R[id]) remove(curR--);        // ... then shrink
        while (curL < L[id]) remove(curL++);
        ans[id] = cur;
    }
    for (int i = 0; i < q; i++) printf("%lld\n", ans[i]);
}
