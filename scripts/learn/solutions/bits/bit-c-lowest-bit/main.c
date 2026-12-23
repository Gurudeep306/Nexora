#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        unsigned long long n;
        scanf("%llu", &n);
        printf("%llu\n", n & (~n + 1));   /* ~n + 1 is -n */
    }
    return 0;
}
