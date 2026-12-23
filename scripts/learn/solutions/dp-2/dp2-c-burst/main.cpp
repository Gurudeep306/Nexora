#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> a(n + 2, 1);                         // walls worth 1 at both ends
    for (int i = 1; i <= n; i++) cin >> a[i];
    vector<vector<long long>> B(n + 2, vector<long long>(n + 2, 0));
    for (int len = 1; len <= n; len++)
        for (int i = 1; i + len - 1 <= n; i++) {
            int j = i + len - 1;
            long long best = 0;
            for (int k = i; k <= j; k++)                   // k is burst last
                best = max(best, B[i][k - 1] + a[i - 1] * a[k] * a[j + 1] + B[k + 1][j]);
            B[i][j] = best;
        }
    cout << B[1][n] << "\n";
}
