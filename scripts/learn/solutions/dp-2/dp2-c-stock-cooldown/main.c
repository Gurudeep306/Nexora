#include <stdio.h>

int main(void) {
    int n;
    long long p;
    scanf("%d %lld", &n, &p);
    const long long NEG = -(1LL << 60);
    long long hold = -p, sold = NEG, rest = 0;
    for (int d = 1; d < n; d++) {
        scanf("%lld", &p);
        long long h = hold > rest - p ? hold : rest - p;   /* keep, or buy after resting */
        long long s = hold + p;                            /* sell what we held */
        long long r = rest > sold ? rest : sold;           /* rest, or cool down */
        hold = h; sold = s; rest = r;
    }
    printf("%lld\n", sold > rest ? sold : rest);
    return 0;
}
