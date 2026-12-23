#include <stdio.h>

int main(void) {
    int n;
    static int d[2052];
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) {
        int b, e;
        scanf("%d %d", &b, &e);
        d[b]++;
        d[e]--;
    }
    int run = 0, best = 0, year = 1950;
    for (int y = 1950; y <= 2050; y++) {
        run += d[y];
        if (run > best) { best = run; year = y; }
    }
    printf("%d\n", year);
    return 0;
}
