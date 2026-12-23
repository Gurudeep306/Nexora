#include <stdio.h>
#include <limits.h>

static long long M[100][100];

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int i = 0; i < R; i++) for (int j = 0; j < C; j++) scanf("%lld", &M[i][j]);
    long long best = LLONG_MIN, col[100];
    for (int top = 0; top < R; top++) {
        for (int j = 0; j < C; j++) col[j] = 0;
        for (int bot = top; bot < R; bot++) {
            long long run = 0;
            for (int j = 0; j < C; j++) {
                col[j] += M[bot][j];
                run = (j == 0 || run < 0) ? col[j] : run + col[j];
                if (run > best) best = run;
            }
        }
    }
    printf("%lld\n", best);
    return 0;
}
