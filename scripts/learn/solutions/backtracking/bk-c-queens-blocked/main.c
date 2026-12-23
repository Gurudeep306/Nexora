#include <stdio.h>

static int n, full, bad[12];

static long long go(int r, int cols, int d1, int d2) {
    if (r == n) return 1;
    long long total = 0;
    int fr = full & ~(cols | d1 | d2 | bad[r]);   /* safe and not broken */
    while (fr) {
        int b = fr & -fr;
        fr ^= b;
        total += go(r + 1, cols | b, ((d1 | b) << 1) & full, (d2 | b) >> 1);
    }
    return total;
}

int main(void) {
    char row[16];
    scanf("%d", &n);
    full = (1 << n) - 1;
    for (int r = 0; r < n; r++) {
        scanf("%s", row);
        for (int c = 0; c < n; c++) if (row[c] == '#') bad[r] |= 1 << c;
    }
    printf("%lld\n", go(0, 0, 0, 0));
    return 0;
}
