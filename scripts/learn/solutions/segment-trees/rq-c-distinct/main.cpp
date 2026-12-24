#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    vector<int> L(q), R(q), order(q), ans(q);
    for (int k = 0; k < q; k++) cin >> L[k] >> R[k];
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int x, int y) { return R[x] < R[y]; });
    vector<int> fw(n + 1, 0);
    auto add = [&](int i, int d) { for (; i <= n; i += i & -i) fw[i] += d; };
    auto prefix = [&](int i) { int s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; };
    unordered_map<int, int> last;                 // value -> its last position so far
    last.reserve(2 * n);
    int k = 0;
    for (int i = 1; i <= n; i++) {
        auto it = last.find(a[i]);
        if (it != last.end()) add(it->second, -1);   // move the mark to i
        add(i, 1);
        last[a[i]] = i;
        for (; k < q && R[order[k]] == i; k++) ans[order[k]] = prefix(i) - prefix(L[order[k]] - 1);
    }
    string out;
    for (int x : ans) out += to_string(x) + '\n';
    cout << out;
}
