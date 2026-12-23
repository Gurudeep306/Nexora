#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) { long long f; cin >> f; pre[i + 1] = pre[i] + f; }
    vector<vector<long long>> C(n + 1, vector<long long>(n + 1, 0));   // keys i..j-1
    for (int len = 1; len <= n; len++)
        for (int i = 0; i + len <= n; i++) {
            int j = i + len;
            long long best = LLONG_MAX;
            for (int r = i; r < j; r++) best = min(best, C[i][r] + C[r + 1][j]);   // root r
            C[i][j] = best + pre[j] - pre[i];                // every search in the range meets the root
        }
    cout << C[0][n] << "\n";
}
