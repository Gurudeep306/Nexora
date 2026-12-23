#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        unsigned long long n;
        scanf("%llu", &n);
        int c = 0;
        while (n) { n &= n - 1; c++; }
        printf("%d\n", c);
    }
    return 0;
}
