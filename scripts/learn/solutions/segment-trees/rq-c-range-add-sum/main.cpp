#include <bits/stdc++.h>
using namespace std;

int n;
vector<long long> B1, B2;                         // B1: d[j], B2: d[j] * j
void upd(vector<long long>& b, int i, long long v) { for (; i <= n + 1; i += i & -i) b[i] += v; }
long long pre(const vector<long long>& b, int i) { long long s = 0; for (; i > 0; i -= i & -i) s += b[i]; return s; }
void rangeAdd(int l, int r, long long x) {
    upd(B1, l, x); upd(B1, r + 1, -x);
    upd(B2, l, x * l); upd(B2, r + 1, -x * (r + 1));
}
long long S(int i) { return (i + 1) * pre(B1, i) - pre(B2, i); }   // a[1] + ... + a[i]

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    B1.assign(n + 2, 0);
    B2.assign(n + 2, 0);
    for (int i = 1; i <= n; i++) { long long x; cin >> x; rangeAdd(i, i, x); }
    string out;
    while (q--) {
        int t, l, r;
        cin >> t >> l >> r;
        if (t == 1) { long long x; cin >> x; rangeAdd(l, r, x); }
        else out += to_string(S(r) - S(l - 1)) + '\n';
    }
    cout << out;
}
