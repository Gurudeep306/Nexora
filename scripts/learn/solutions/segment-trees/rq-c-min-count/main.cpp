#include <bits/stdc++.h>
using namespace std;

typedef pair<long long, int> P;                   // (minimum, how many times)
const P NONE = {LLONG_MAX, 0};
P merge(P x, P y) {
    if (x.first != y.first) return x.first < y.first ? x : y;
    return {x.first, x.second + y.second};
}
int n;
vector<P> t;

void build(int v, int l, int r, const vector<long long>& a) {
    if (l == r) { t[v] = {a[l], 1}; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
    t[v] = merge(t[2 * v], t[2 * v + 1]);
}
void update(int v, int l, int r, int i, long long x) {
    if (l == r) { t[v] = {x, 1}; return; }
    int m = (l + r) / 2;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = merge(t[2 * v], t[2 * v + 1]);
}
P query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return NONE;
    if (ql <= l && r <= qr) return t[v];
    int m = (l + r) / 2;
    return merge(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr));
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    vector<long long> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    t.assign(4 * n, NONE);
    build(1, 1, n, a);
    string out;
    while (q--) {
        int k, u;
        long long v;
        cin >> k >> u >> v;
        if (k == 1) update(1, 1, n, u, v);
        else {
            P p = query(1, 1, n, u, (int)v);
            out += to_string(p.first) + ' ' + to_string(p.second) + '\n';
        }
    }
    cout << out;
}
