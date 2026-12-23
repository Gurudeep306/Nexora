#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        unsigned long long n;
        scanf("%llu", &n);
        int len = 0;
        while (n) { n >>= 1; len++; }
        printf("%d\n", len);
    }
    return 0;
}
