#include <bits/stdc++.h>
using namespace std;

struct Info { long long sum, pre, suf, best; };
Info leaf(long long x) { return {x, x, x, x}; }
Info merge(const Info& L, const Info& R) {
    return {L.sum + R.sum, max(L.pre, L.sum + R.pre), max(R.suf, R.sum + L.suf),
            max({L.best, R.best, L.suf + R.pre})};
}
int n;
vector<Info> t;

void build(int v, int l, int r, const vector<long long>& a) {
    if (l == r) { t[v] = leaf(a[l]); return; }
    int m = (l + r) / 2;
    build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
    t[v] = merge(t[2 * v], t[2 * v + 1]);
}
void update(int v, int l, int r, int i, long long x) {
    if (l == r) { t[v] = leaf(x); return; }
    int m = (l + r) / 2;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = merge(t[2 * v], t[2 * v + 1]);
}
Info query(int v, int l, int r, int ql, int qr) {    // ql..qr overlaps l..r
    if (ql <= l && r <= qr) return t[v];
    int m = (l + r) / 2;
    if (qr <= m) return query(2 * v, l, m, ql, qr);
    if (ql > m) return query(2 * v + 1, m + 1, r, ql, qr);
    return merge(query(2 * v, l, m, ql, qr), query(2 * v + 1, m + 1, r, ql, qr));   // left before right
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    vector<long long> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    t.resize(4 * n);
    build(1, 1, n, a);
    string out;
    while (q--) {
        int k, u;
        long long v;
        cin >> k >> u >> v;
        if (k == 1) update(1, 1, n, u, v);
        else out += to_string(query(1, 1, n, u, (int)v).best) + '\n';
    }
    cout << out;
}
