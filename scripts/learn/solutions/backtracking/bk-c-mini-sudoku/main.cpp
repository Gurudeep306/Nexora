#include <bits/stdc++.h>
using namespace std;

int rowM[4], colM[4], boxM[4];
vector<pair<int, int>> cells;

int boxOf(int r, int c) { return r / 2 * 2 + c / 2; }

long long go(size_t k) {
    if (k == cells.size()) return 1;
    auto [r, c] = cells[k];
    int b = boxOf(r, c), used = rowM[r] | colM[c] | boxM[b];
    long long total = 0;
    for (int d = 1; d <= 4; d++) {
        if (used >> d & 1) continue;
        rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[b] |= 1 << d;
        total += go(k + 1);
        rowM[r] &= ~(1 << d); colM[c] &= ~(1 << d); boxM[b] &= ~(1 << d);
    }
    return total;
}

int main() {
    for (int r = 0; r < 4; r++) {
        string s; cin >> s;
        for (int c = 0; c < 4; c++) {
            int d = s[c] - '0', b = boxOf(r, c);
            if (!d) { cells.push_back({r, c}); continue; }
            if ((rowM[r] | colM[c] | boxM[b]) >> d & 1) { cout << 0 << "\n"; return 0; }   // givens clash
            rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[b] |= 1 << d;
        }
    }
    cout << go(0) << "\n";
}
