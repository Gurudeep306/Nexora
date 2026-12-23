#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int R, C;
    cin >> R >> C;
    vector<vector<long long>> M(R, vector<long long>(C));
    for (auto& row : M) for (auto& x : row) cin >> x;
    long long best = LLONG_MIN;
    vector<long long> col(C);
    for (int top = 0; top < R; top++) {
        fill(col.begin(), col.end(), 0);
        for (int bot = top; bot < R; bot++) {
            long long run = 0;
            for (int j = 0; j < C; j++) {
                col[j] += M[bot][j];                // column j summed over rows top..bot
                run = (j == 0) ? col[j] : max(col[j], run + col[j]);   // Kadane on the band
                best = max(best, run);
            }
        }
    }
    cout << best << '\n';
}
