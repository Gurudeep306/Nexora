#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int r, c; cin >> r >> c;
    vector<string> g(r);
    for (auto& s : g) cin >> s;
    vector<long long> row(c, 0);
    row[0] = 1;                                     // one way to stand at the start (if free)
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) {
            if (g[i][j] == '#') row[j] = 0;         // no route enters a wall
            else if (j) row[j] = (row[j] + row[j - 1]) % MOD;
        }
    cout << row[c - 1] << "\n";
}
