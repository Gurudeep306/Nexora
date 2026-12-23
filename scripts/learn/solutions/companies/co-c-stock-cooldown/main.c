#include <stdio.h>
#include <limits.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long hold = LLONG_MIN / 4, sold = 0, rest = 0;
    for (int i = 0; i < n; i++) {
        long long x; scanf("%lld", &x);
        long long h2 = hold > rest - x ? hold : rest - x;   /* keep holding, or buy from rest */
        long long s2 = hold + x;                             /* sell today */
        long long r2 = rest > sold ? rest : sold;            /* stay out, or finish the cooldown */
        hold = h2; sold = s2; rest = r2;                     /* all three from yesterday's values */
    }
    printf("%lld\n", sold > rest ? sold : rest);
    return 0;
}
