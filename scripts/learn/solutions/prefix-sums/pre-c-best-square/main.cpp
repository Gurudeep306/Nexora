#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int R, C, k;
    cin >> R >> C >> k;
    vector<vector<long long>> P(R + 1, vector<long long>(C + 1, 0));
    for (int i = 0; i < R; i++)
        for (int j = 0; j < C; j++) {
            long long v;
            cin >> v;
            P[i + 1][j + 1] = v + P[i][j + 1] + P[i + 1][j] - P[i][j];
        }
    long long best = LLONG_MIN;
    for (int i = 0; i + k <= R; i++)
        for (int j = 0; j + k <= C; j++)
            best = max(best, P[i + k][j + k] - P[i][j + k] - P[i + k][j] + P[i][j]);
    cout << best << '\n';
}
