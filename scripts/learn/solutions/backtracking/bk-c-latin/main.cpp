#include <bits/stdc++.h>
using namespace std;

int n, rowM[6], colM[6];
vector<pair<int, int>> cells;

long long go(size_t k) {
    if (k == cells.size()) return 1;
    auto [r, c] = cells[k];
    long long total = 0;
    for (int v = 1; v <= n; v++) {
        if ((rowM[r] >> v & 1) || (colM[c] >> v & 1)) continue;   // already in row or column
        rowM[r] |= 1 << v; colM[c] |= 1 << v;
        total += go(k + 1);
        rowM[r] &= ~(1 << v); colM[c] &= ~(1 << v);
    }
    return total;
}

int main() {
    cin >> n;
    for (int r = 0; r < n; r++) {
        string s; cin >> s;
        for (int c = 0; c < n; c++) {
            int v = s[c] - '0';
            if (!v) { cells.push_back({r, c}); continue; }
            if ((rowM[r] >> v & 1) || (colM[c] >> v & 1)) { cout << 0 << "\n"; return 0; }
            rowM[r] |= 1 << v; colM[c] |= 1 << v;
        }
    }
    cout << go(0) << "\n";
}
