#include <stdio.h>

static int n, rowM[6], colM[6], cr[25], cc[25], m = 0;

static long long go(int k) {
    if (k == m) return 1;
    int r = cr[k], c = cc[k];
    long long total = 0;
    for (int v = 1; v <= n; v++) {
        if ((rowM[r] >> v & 1) || (colM[c] >> v & 1)) continue;   /* already used */
        rowM[r] |= 1 << v; colM[c] |= 1 << v;
        total += go(k + 1);
        rowM[r] &= ~(1 << v); colM[c] &= ~(1 << v);
    }
    return total;
}

int main(void) {
    char s[8];
    scanf("%d", &n);
    for (int r = 0; r < n; r++) {
        scanf("%s", s);
        for (int c = 0; c < n; c++) {
            int v = s[c] - '0';
            if (!v) { cr[m] = r; cc[m] = c; m++; continue; }
            if ((rowM[r] >> v & 1) || (colM[c] >> v & 1)) { puts("0"); return 0; }
            rowM[r] |= 1 << v; colM[c] |= 1 << v;
        }
    }
    printf("%lld\n", go(0));
    return 0;
}
