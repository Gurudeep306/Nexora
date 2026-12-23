#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long k; cin >> n >> k;
    vector<vector<long long>> g(n, vector<long long>(n));
    for (auto &row : g) for (auto &x : row) cin >> x;
    auto count = [&](long long v) {                  // how many values are <= v (staircase walk)
        long long cnt = 0; int i = n - 1, j = 0;
        while (i >= 0 && j < n) {
            if (g[i][j] <= v) { cnt += i + 1; j++; } // the whole column up to row i counts
            else i--;
        }
        return cnt;
    };
    long long lo = g[0][0], hi = g[n - 1][n - 1];
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;          // floor, also for negative values
        if (count(mid) >= k) hi = mid; else lo = mid + 1;
    }
    cout << lo << "\n";
}
