#include <stdio.h>

static int rowM[4], colM[4], boxM[4], cr[16], cc[16], m = 0;

static int boxOf(int r, int c) { return r / 2 * 2 + c / 2; }

static long long go(int k) {
    if (k == m) return 1;
    int r = cr[k], c = cc[k], b = boxOf(r, c), used = rowM[r] | colM[c] | boxM[b];
    long long total = 0;
    for (int d = 1; d <= 4; d++) {
        if (used >> d & 1) continue;
        rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[b] |= 1 << d;
        total += go(k + 1);
        rowM[r] &= ~(1 << d); colM[c] &= ~(1 << d); boxM[b] &= ~(1 << d);
    }
    return total;
}

int main(void) {
    char s[8];
    for (int r = 0; r < 4; r++) {
        scanf("%s", s);
        for (int c = 0; c < 4; c++) {
            int d = s[c] - '0', b = boxOf(r, c);
            if (!d) { cr[m] = r; cc[m] = c; m++; continue; }
            if ((rowM[r] | colM[c] | boxM[b]) >> d & 1) { puts("0"); return 0; }   /* givens clash */
            rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[b] |= 1 << d;
        }
    }
    printf("%lld\n", go(0));
    return 0;
}
