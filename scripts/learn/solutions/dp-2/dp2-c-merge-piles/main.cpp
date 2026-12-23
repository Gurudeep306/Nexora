#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) { long long x; cin >> x; pre[i + 1] = pre[i] + x; }
    vector<vector<long long>> C(n, vector<long long>(n, 0));
    for (int len = 2; len <= n; len++)
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            long long best = LLONG_MAX;
            for (int k = i; k < j; k++) best = min(best, C[i][k] + C[k + 1][j]);   // last merge at k
            C[i][j] = best + pre[j + 1] - pre[i];                                   // costs the whole range
        }
    cout << C[0][n - 1] << "\n";
}
