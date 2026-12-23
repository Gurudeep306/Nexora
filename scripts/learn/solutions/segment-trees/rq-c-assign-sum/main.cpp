#include <bits/stdc++.h>
using namespace std;

int n;
vector<long long> sm, val;                        // sum of the range; the value it is set to
vector<char> has;                                 // is a "set to val" tag pending?

void apply(int v, int len, long long x) { sm[v] = x * len; has[v] = 1; val[v] = x; }
void push(int v, int l, int m, int r) {
    if (has[v]) { apply(2 * v, m - l + 1, val[v]); apply(2 * v + 1, r - m, val[v]); has[v] = 0; }
}
void build(int v, int l, int r, const vector<long long>& a) {
    if (l == r) { sm[v] = a[l]; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
    sm[v] = sm[2 * v] + sm[2 * v + 1];
}
void update(int v, int l, int r, int ql, int qr, long long x) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, r - l + 1, x); return; }
    int m = (l + r) / 2;
    push(v, l, m, r);
    update(2 * v, l, m, ql, qr, x); update(2 * v + 1, m + 1, r, ql, qr, x);
    sm[v] = sm[2 * v] + sm[2 * v + 1];
}
long long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return sm[v];
    int m = (l + r) / 2;
    push(v, l, m, r);
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    vector<long long> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    sm.assign(4 * n, 0); val.assign(4 * n, 0); has.assign(4 * n, 0);
    build(1, 1, n, a);
    string out;
    while (q--) {
        int k, l, r;
        cin >> k >> l >> r;
        if (k == 1) { long long x; cin >> x; update(1, 1, n, l, r, x); }
        else out += to_string(query(1, 1, n, l, r)) + '\n';
    }
    cout << out;
}
