#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int len; scanf("%d", &len);
    int m = len / 2;
    long long *left = malloc(sizeof(long long) * m), *val = malloc(sizeof(long long) * m);
    for (int i = 0; i < m; i++) scanf("%lld %lld", &left[i], &val[i]);
    int q, i = 0; scanf("%d", &q);
    char op[8];
    while (q--) {
        long long n, last = -1;
        scanf("%7s %lld", op, &n);
        while (i < m && n > 0) {
            if (left[i] >= n) {                  /* this run covers the rest */
                left[i] -= n; last = val[i]; n = 0;
                if (left[i] == 0) i++;
            } else { n -= left[i]; i++; }        /* eat the whole run */
        }
        printf("%lld\n", n == 0 ? last : -1LL);
    }
    return 0;
}
