#include <bits/stdc++.h>
using namespace std;

int g[9][9], rowM[9], colM[9], boxM[9];

int boxOf(int r, int c) { return r / 3 * 3 + c / 3; }

bool solve() {
    int br = -1, bc = -1, bestFree = 0, bestCnt = 10;
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++) {
            if (g[r][c]) continue;
            int fr = ~(rowM[r] | colM[c] | boxM[boxOf(r, c)]) & 0x3FE;   // bits 1..9
            int cnt = __builtin_popcount(fr);
            if (cnt < bestCnt) { bestCnt = cnt; br = r; bc = c; bestFree = fr; }
        }
    if (br < 0) return true;                       // no empty cell left
    if (bestCnt == 0) return false;                // a cell with no digit: dead end
    int b = boxOf(br, bc);
    for (int d = 1; d <= 9; d++) {
        if (!(bestFree >> d & 1)) continue;
        g[br][bc] = d; rowM[br] |= 1 << d; colM[bc] |= 1 << d; boxM[b] |= 1 << d;
        if (solve()) return true;
        g[br][bc] = 0; rowM[br] &= ~(1 << d); colM[bc] &= ~(1 << d); boxM[b] &= ~(1 << d);
    }
    return false;
}

int main() {
    for (int r = 0; r < 9; r++) {
        string s; cin >> s;
        for (int c = 0; c < 9; c++) {
            int d = s[c] - '0';
            g[r][c] = d;
            if (d) { rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[boxOf(r, c)] |= 1 << d; }
        }
    }
    solve();
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) cout << g[r][c];
        cout << "\n";
    }
}
