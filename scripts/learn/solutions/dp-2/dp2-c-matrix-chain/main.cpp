#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> d(n + 1);
    for (auto& x : d) cin >> x;
    vector<vector<long long>> C(n + 2, vector<long long>(n + 2, 0));
    for (int len = 2; len <= n; len++)
        for (int i = 1; i + len - 1 <= n; i++) {
            int j = i + len - 1;
            C[i][j] = LLONG_MAX;
            for (int k = i; k < j; k++)                           // the last multiplication
                C[i][j] = min(C[i][j], C[i][k] + C[k + 1][j] + d[i - 1] * d[k] * d[j]);
        }
    cout << C[1][n] << "\n";
}
