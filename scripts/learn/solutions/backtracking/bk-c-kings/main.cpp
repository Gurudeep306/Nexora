#include <bits/stdc++.h>
using namespace std;

int n, cells;
bool taken[8][8];

bool safe(int r, int c) {
    for (int dr = -1; dr <= 1; dr++)
        for (int dc = -1; dc <= 1; dc++) {
            int rr = r + dr, cc = c + dc;
            if (rr >= 0 && rr < n && cc >= 0 && cc < n && taken[rr][cc]) return false;
        }
    return true;
}

long long go(int idx, int left) {
    if (left == 0) return 1;
    long long total = 0;
    for (int i = idx; cells - i >= left; i++) {      // enough cells must remain
        int r = i / n, c = i % n;
        if (!safe(r, c)) continue;
        taken[r][c] = true;
        total += go(i + 1, left - 1);
        taken[r][c] = false;
    }
    return total;
}

int main() {
    int k; cin >> n >> k;
    cells = n * n;
    cout << go(0, k) << "\n";
}
