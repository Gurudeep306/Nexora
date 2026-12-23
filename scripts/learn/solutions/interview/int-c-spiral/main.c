#include <stdio.h>

static long long m[305][305];

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) scanf("%lld", &m[r][c]);
    int top = 0, bot = R - 1, lf = 0, rt = C - 1, printed = 0;
#define OUT(v) printf(printed++ ? " %lld" : "%lld", (v))
    while (top <= bot && lf <= rt) {
        for (int c = lf; c <= rt; c++) OUT(m[top][c]);
        for (int r = top + 1; r <= bot; r++) OUT(m[r][rt]);
        if (top < bot) for (int c = rt - 1; c >= lf; c--) OUT(m[bot][c]);     /* not a single row */
        if (lf < rt) for (int r = bot - 1; r > top; r--) OUT(m[r][lf]);       /* not a single column */
        top++; bot--; lf++; rt--;
    }
    printf("\n");
    return 0;
}
