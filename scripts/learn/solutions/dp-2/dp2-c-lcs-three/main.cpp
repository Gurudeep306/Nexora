#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b, c;
    cin >> a >> b >> c;
    int n = a.size(), m = b.size(), r = c.size();
    vector<vector<int>> prev(m + 1, vector<int>(r + 1, 0)), cur = prev;
    for (int i = 1; i <= n; i++) {
        for (int j = 0; j <= m; j++) fill(cur[j].begin(), cur[j].end(), 0);
        for (int j = 1; j <= m; j++)
            for (int k = 1; k <= r; k++)
                if (a[i - 1] == b[j - 1] && b[j - 1] == c[k - 1])
                    cur[j][k] = prev[j - 1][k - 1] + 1;                    // all three used
                else
                    cur[j][k] = max({prev[j][k], cur[j - 1][k], cur[j][k - 1]}); // drop one
        swap(prev, cur);
    }
    cout << prev[m][r] << "\n";
}
