#include <bits/stdc++.h>
using namespace std;
const long long MOD = 1000000007LL;
int r, c;
vector<string> g;
long long memo[105][105];

long long paths(int i, int j) {
    if (i < 0 || j < 0 || g[i][j] == '#') return 0;
    if (i == 0 && j == 0) return 1;
    if (memo[i][j] != -1) return memo[i][j];
    return memo[i][j] = (paths(i - 1, j) + paths(i, j - 1)) % MOD;   // from above + from the left
}

int main() {
    cin >> r >> c;
    g.resize(r);
    for (auto &row : g) cin >> row;
    memset(memo, -1, sizeof memo);
    cout << paths(r - 1, c - 1) << "\n";
}
