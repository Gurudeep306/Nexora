#include <stdio.h>

static int n, q[24], col[24], d1[48], d2[48];

static int go(int r) {
    if (r == n) return 1;
    for (int c = 0; c < n; c++) {
        if (col[c] || d1[r + c] || d2[r - c + n - 1]) continue;   /* attacked */
        col[c] = d1[r + c] = d2[r - c + n - 1] = 1; q[r] = c;
        if (go(r + 1)) return 1;                                  /* first board wins */
        col[c] = d1[r + c] = d2[r - c + n - 1] = 0;
    }
    return 0;
}

int main(void) {
    scanf("%d", &n);
    if (!go(0)) { puts("-1"); return 0; }
    for (int r = 0; r < n; r++) printf(r + 1 < n ? "%d " : "%d\n", q[r] + 1);
    return 0;
}
