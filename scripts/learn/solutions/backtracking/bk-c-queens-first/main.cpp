#include <bits/stdc++.h>
using namespace std;

int n;
vector<int> q;
vector<bool> col, d1, d2;

bool go(int r) {
    if (r == n) return true;
    for (int c = 0; c < n; c++) {
        if (col[c] || d1[r + c] || d2[r - c + n - 1]) continue;   // attacked
        col[c] = d1[r + c] = d2[r - c + n - 1] = true; q[r] = c;
        if (go(r + 1)) return true;                               // first board wins
        col[c] = d1[r + c] = d2[r - c + n - 1] = false;
    }
    return false;
}

int main() {
    cin >> n;
    q.assign(n, 0); col.assign(n, false); d1.assign(2 * n, false); d2.assign(2 * n, false);
    if (!go(0)) { cout << -1 << "\n"; return 0; }
    for (int r = 0; r < n; r++) cout << q[r] + 1 << (r + 1 < n ? ' ' : '\n');
}
