#include <stdio.h>
typedef unsigned long long ull;

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        ull x;
        scanf("%llu", &x);
        ull c = x & (~x + 1);
        ull r = x + c;
        printf("%llu\n", (((r ^ x) >> 2) / c) | r);
    }
    return 0;
}
