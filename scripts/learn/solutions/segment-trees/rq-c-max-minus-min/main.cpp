#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    int K = 1;
    while ((1 << K) <= n) K++;
    vector<vector<int>> mx(K, vector<int>(n)), mn(K, vector<int>(n));
    for (int i = 0; i < n; i++) { cin >> mx[0][i]; mn[0][i] = mx[0][i]; }
    for (int k = 1; k < K; k++)
        for (int i = 0; i + (1 << k) <= n; i++) {
            int j = i + (1 << (k - 1));
            mx[k][i] = max(mx[k - 1][i], mx[k - 1][j]);
            mn[k][i] = min(mn[k - 1][i], mn[k - 1][j]);
        }
    string out;
    while (q--) {
        int l, r;
        cin >> l >> r;
        l--, r--;
        int k = __lg(r - l + 1), s = r - (1 << k) + 1;
        out += to_string(max(mx[k][l], mx[k][s]) - min(mn[k][l], mn[k][s])) + '\n';
    }
    cout << out;
}
