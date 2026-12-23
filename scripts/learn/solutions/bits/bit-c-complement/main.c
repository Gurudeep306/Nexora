#include <stdio.h>
typedef unsigned long long ull;

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        ull n;
        scanf("%llu", &n);
        if (n == 0) { puts("1"); continue; }
        int k = 0;
        for (ull m = n; m; m >>= 1) k++;      /* bit length */
        printf("%llu\n", n ^ ((1ULL << k) - 1));
    }
    return 0;
}
