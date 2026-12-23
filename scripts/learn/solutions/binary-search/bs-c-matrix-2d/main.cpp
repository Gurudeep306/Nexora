#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c, q;
    scanf("%d %d %d", &r, &c, &q);
    vector<vector<int>> M(r, vector<int>(c));
    for (auto& row : M) for (auto& x : row) scanf("%d", &x);
    string out;
    while (q--) {
        int x;
        scanf("%d", &x);
        int i = 0, j = c - 1;
        bool ok = false;
        while (i < r && j >= 0) {
            if (M[i][j] == x) { ok = true; break; }
            if (M[i][j] > x) j--; else i++;
        }
        out += ok ? "YES\n" : "NO\n";
    }
    fputs(out.c_str(), stdout);
}
