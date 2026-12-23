#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<int> a(n);
    for (auto& x : a) scanf("%d", &x);
    vector<int> vals(a);                          // values become 0 .. n-1
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    for (auto& x : a) x = lower_bound(vals.begin(), vals.end(), x) - vals.begin();
    int V = n;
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
    int cur = 0;                                    // cur = how many values have a count above 0
    auto add = [&](int i) { int x = a[i]; if (cnt[x]++ == 0) cur++; };
    auto remove = [&](int i) { int x = a[i]; if (--cnt[x] == 0) cur--; };
    vector<int> ans(q);
    int curL = 0, curR = -1;
    for (int id : order) {
        while (curR < R[id]) add(++curR);           // grow first ...
        while (curL > L[id]) add(--curL);
        while (curR > R[id]) remove(curR--);        // ... then shrink
        while (curL < L[id]) remove(curL++);
        ans[id] = cur;
    }
    for (int i = 0; i < q; i++) printf("%d\n", ans[i]);
}
