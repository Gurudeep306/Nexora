#include <stdio.h>

int main(void) {
    int n, m;
    scanf("%d %d", &n, &m);
    for (int i = 0; i < n; i++) {
        long long s = 0;             /* fresh total for every row */
        for (int j = 0; j < m; j++) {
            long long x;
            scanf("%lld", &x);
            s += x;
        }
        printf("%lld\n", s);
    }
    return 0;
}
