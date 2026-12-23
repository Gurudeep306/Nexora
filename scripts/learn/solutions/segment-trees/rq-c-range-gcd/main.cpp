#include <bits/stdc++.h>
using namespace std;

long long comb(long long x, long long y) { return __gcd(x, y); }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    int K = 1;
    while ((1 << K) <= n) K++;
    vector<vector<long long>> st(K, vector<long long>(n));
    for (auto& x : st[0]) cin >> x;
    for (int k = 1; k < K; k++)                   // st[k][i] covers a[i .. i + 2^k - 1]
        for (int i = 0; i + (1 << k) <= n; i++)
            st[k][i] = comb(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);
    string out;
    while (q--) {
        int l, r;
        cin >> l >> r;
        l--, r--;
        int k = __lg(r - l + 1);
        long long x = st[k][l], y = st[k][r - (1 << k) + 1];   // two blocks that cover l..r
        out += to_string(comb(x, y)) + '\n';
    }
    cout << out;
}
