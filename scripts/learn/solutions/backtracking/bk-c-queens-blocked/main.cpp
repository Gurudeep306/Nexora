#include <bits/stdc++.h>
using namespace std;

int n, full;
vector<int> bad;

long long go(int r, int cols, int d1, int d2) {
    if (r == n) return 1;
    long long total = 0;
    int free_ = full & ~(cols | d1 | d2 | bad[r]);   // safe and not broken
    while (free_) {
        int b = free_ & -free_;
        free_ ^= b;
        total += go(r + 1, cols | b, ((d1 | b) << 1) & full, (d2 | b) >> 1);
    }
    return total;
}

int main() {
    cin >> n;
    full = (1 << n) - 1;
    bad.assign(n, 0);
    for (int r = 0; r < n; r++) {
        string row; cin >> row;
        for (int c = 0; c < n; c++) if (row[c] == '#') bad[r] |= 1 << c;
    }
    cout << go(0, 0, 0, 0) << "\n";
}
