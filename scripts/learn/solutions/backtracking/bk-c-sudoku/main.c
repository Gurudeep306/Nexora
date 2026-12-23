#include <stdio.h>

static int g[9][9], rowM[9], colM[9], boxM[9];

static int boxOf(int r, int c) { return r / 3 * 3 + c / 3; }

static int popcount(int x) { int n = 0; while (x) { x &= x - 1; n++; } return n; }

static int solve(void) {
    int br = -1, bc = -1, bestFree = 0, bestCnt = 10;
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++) {
            if (g[r][c]) continue;
            int fr = ~(rowM[r] | colM[c] | boxM[boxOf(r, c)]) & 0x3FE;   /* bits 1..9 */
            int cnt = popcount(fr);
            if (cnt < bestCnt) { bestCnt = cnt; br = r; bc = c; bestFree = fr; }
        }
    if (br < 0) return 1;                          /* no empty cell left */
    if (bestCnt == 0) return 0;                    /* a cell with no digit: dead end */
    int b = boxOf(br, bc);
    for (int d = 1; d <= 9; d++) {
        if (!(bestFree >> d & 1)) continue;
        g[br][bc] = d; rowM[br] |= 1 << d; colM[bc] |= 1 << d; boxM[b] |= 1 << d;
        if (solve()) return 1;
        g[br][bc] = 0; rowM[br] &= ~(1 << d); colM[bc] &= ~(1 << d); boxM[b] &= ~(1 << d);
    }
    return 0;
}

int main(void) {
    char s[16];
    for (int r = 0; r < 9; r++) {
        scanf("%s", s);
        for (int c = 0; c < 9; c++) {
            int d = s[c] - '0';
            g[r][c] = d;
            if (d) { rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[boxOf(r, c)] |= 1 << d; }
        }
    }
    solve();
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) putchar('0' + g[r][c]);
        putchar('\n');
    }
    return 0;
}
