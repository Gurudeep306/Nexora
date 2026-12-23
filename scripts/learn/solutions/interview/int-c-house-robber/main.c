#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long take = 0, skip = 0;              /* best with this stall run / skipped */
    for (int i = 0; i < n; i++) {
        long long x; scanf("%lld", &x);
        long long t = skip + x;                /* running it: the previous was skipped */
        skip = take > skip ? take : skip;
        take = t;
    }
    printf("%lld\n", take > skip ? take : skip);
    return 0;
}
