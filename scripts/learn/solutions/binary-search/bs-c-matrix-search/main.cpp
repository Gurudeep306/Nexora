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
        int lo = 0, hi = r * c - 1;
        bool ok = false;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int v = M[mid / c][mid % c];
            if (v == x) { ok = true; break; }
            if (v < x) lo = mid + 1; else hi = mid - 1;
        }
        out += ok ? "YES\n" : "NO\n";
    }
    fputs(out.c_str(), stdout);
}
