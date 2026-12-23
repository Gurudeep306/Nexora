#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> a(n + 1), pos(n);
    for (int i = 1; i <= n; i++) cin >> a[i];
    iota(pos.begin(), pos.end(), 1);
    sort(pos.begin(), pos.end(), [&](int x, int y) { return a[x] < a[y]; });
    vector<int> L(q), R(q), X(q), order(q), ans(q);
    for (int k = 0; k < q; k++) cin >> L[k] >> R[k] >> X[k];
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int x, int y) { return X[x] < X[y]; });
    vector<int> fw(n + 1, 0);
    auto add = [&](int i) { for (; i <= n; i += i & -i) fw[i]++; };
    auto prefix = [&](int i) { int s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; };
    int p = 0;
    for (int k : order) {
        while (p < n && a[pos[p]] <= X[k]) add(pos[p++]);   // switch on every value <= x
        ans[k] = prefix(R[k]) - prefix(L[k] - 1);
    }
    string out;
    for (int x : ans) out += to_string(x) + '\n';
    cout << out;
}
