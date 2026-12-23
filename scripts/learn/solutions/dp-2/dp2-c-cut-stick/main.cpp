#include <bits/stdc++.h>
using namespace std;

int main() {
    long long L; int m;
    cin >> L >> m;
    vector<long long> p(m + 2);
    p[0] = 0; p[m + 1] = L;
    for (int i = 1; i <= m; i++) cin >> p[i];
    sort(p.begin(), p.end());
    int k = m + 2;
    vector<vector<long long>> C(k, vector<long long>(k, 0));
    for (int gap = 2; gap < k; gap++)
        for (int i = 0; i + gap < k; i++) {
            int j = i + gap;
            long long best = LLONG_MAX;
            for (int x = i + 1; x < j; x++) best = min(best, C[i][x] + C[x][j]);   // first cut at x
            C[i][j] = best + p[j] - p[i];                                           // costs the piece
        }
    cout << C[0][k - 1] << "\n";
}
