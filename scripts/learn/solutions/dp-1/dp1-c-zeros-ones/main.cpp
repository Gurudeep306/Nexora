#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m0, m1; cin >> n >> m0 >> m1;
    vector<vector<int>> best(m0 + 1, vector<int>(m1 + 1, 0));
    for (int i = 0; i < n; i++) {
        string s; cin >> s;
        int z = count(s.begin(), s.end(), '0'), o = s.size() - z;
        for (int a = m0; a >= z; a--)               // both downward: each string once
            for (int b = m1; b >= o; b--)
                best[a][b] = max(best[a][b], best[a - z][b - o] + 1);
    }
    cout << best[m0][m1] << "\n";
}
