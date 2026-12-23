#include <stdio.h>

static int full;

static long long go(int cols, int d1, int d2) {
    if (cols == full) return 1;                            /* a queen in every row */
    long long cnt = 0;
    int free = full & ~(cols | d1 | d2);                    /* safe columns in this row */
    while (free) {
        int bit = free & -free;                             /* lowest safe column */
        free ^= bit;
        cnt += go(cols | bit, ((d1 | bit) << 1) & full, (d2 | bit) >> 1);   /* diagonals move one column per row */
    }
    return cnt;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    full = (1 << n) - 1;
    printf("%lld\n", go(0, 0, 0));
    return 0;
}
