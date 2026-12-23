#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    vector<vector<long long>> D(n, vector<long long>(n, 0));
    for (int gap = 2; gap < n; gap++)
        for (int i = 0; i + gap < n; i++) {
            int j = i + gap;
            long long best = LLONG_MAX;
            for (int k = i + 1; k < j; k++)                    // triangle (i, k, j) on side i–j
                best = min(best, D[i][k] + D[k][j] + a[i] * a[k] * a[j]);
            D[i][j] = best;
        }
    cout << D[0][n - 1] << "\n";
}
