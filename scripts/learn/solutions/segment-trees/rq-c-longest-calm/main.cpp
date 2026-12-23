#include <bits/stdc++.h>
using namespace std;

int n, K;
vector<vector<int>> mx, mn;

int spread(int l, int r) {                        // max - min of a[l..r], O(1)
    int k = __lg(r - l + 1), s = r - (1 << k) + 1;
    return max(mx[k][l], mx[k][s]) - min(mn[k][l], mn[k][s]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long lim;
    cin >> n >> lim;
    K = 1;
    while ((1 << K) <= n) K++;
    mx.assign(K, vector<int>(n));
    mn.assign(K, vector<int>(n));
    for (int i = 0; i < n; i++) { cin >> mx[0][i]; mn[0][i] = mx[0][i]; }
    for (int k = 1; k < K; k++)
        for (int i = 0; i + (1 << k) <= n; i++) {
            int j = i + (1 << (k - 1));
            mx[k][i] = max(mx[k - 1][i], mx[k - 1][j]);
            mn[k][i] = min(mn[k - 1][i], mn[k - 1][j]);
        }
    int best = 0, l = 0;
    for (int r = 0; r < n; r++) {
        while (spread(l, r) > lim) l++;          // shrink until calm
        best = max(best, r - l + 1);
    }
    cout << best << '\n';
}
