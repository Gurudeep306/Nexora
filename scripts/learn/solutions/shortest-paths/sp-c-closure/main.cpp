#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<bitset<200>> r(n);
    for (int i = 0; i < n; i++) r[i][i] = 1;
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        r[u - 1][v - 1] = 1;
    }
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++)
            if (r[i][k]) r[i] |= r[k]; // i reaches k, so i reaches all that k reaches
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) cout << r[i][j];
        cout << '\n';
    }
}
