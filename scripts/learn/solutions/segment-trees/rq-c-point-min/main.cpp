#include <bits/stdc++.h>
using namespace std;

const long long INF = LLONG_MAX;
int n;
vector<long long> t;                              // t[v] = minimum of node v's range

void build(int v, int l, int r, const vector<long long>& a) {
    if (l == r) { t[v] = a[l]; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
    t[v] = min(t[2 * v], t[2 * v + 1]);
}
void update(int v, int l, int r, int i, long long x) {
    if (l == r) { t[v] = x; return; }
    int m = (l + r) / 2;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = min(t[2 * v], t[2 * v + 1]);
}
long long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return INF;             // outside
    if (ql <= l && r <= qr) return t[v];          // fully inside
    int m = (l + r) / 2;
    return min(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr));
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    vector<long long> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    t.assign(4 * n, 0);
    build(1, 1, n, a);
    string out;
    while (q--) {
        int k, u;
        long long v;
        cin >> k >> u >> v;
        if (k == 1) update(1, 1, n, u, v);
        else out += to_string(query(1, 1, n, u, (int)v)) + '\n';
    }
    cout << out;
}
