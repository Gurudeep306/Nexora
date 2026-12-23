#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        unsigned long long a, b;
        scanf("%llu %llu", &a, &b);
        unsigned long long x = a ^ b;
        int c = 0;
        while (x) { x &= x - 1; c++; }
        printf("%d\n", c);
    }
    return 0;
}
