#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c; scanf("%d %d", &r, &c);
    vector<vector<long long>> g(r, vector<long long>(c)), best(r, vector<long long>(c));
    for (auto& row : g) for (auto& x : row) scanf("%lld", &x);
    for (int i = r - 1; i >= 0; i--)                // most gold from (i, j) to the corner
        for (int j = c - 1; j >= 0; j--) {
            long long nxt = 0;
            if (i + 1 < r && j + 1 < c) nxt = max(best[i + 1][j], best[i][j + 1]);
            else if (i + 1 < r) nxt = best[i + 1][j];
            else if (j + 1 < c) nxt = best[i][j + 1];
            best[i][j] = g[i][j] + nxt;
        }
    string path;
    int i = 0, j = 0;
    while (i != r - 1 || j != c - 1) {              // prefer D whenever it stays optimal
        if (i + 1 < r && (j + 1 >= c || best[i + 1][j] >= best[i][j + 1])) { path += 'D'; i++; }
        else { path += 'R'; j++; }
    }
    printf("%lld\n%s\n", best[0][0], path.c_str());
}
