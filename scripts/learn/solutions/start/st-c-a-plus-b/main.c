#include <stdio.h>

int main(void) {
    long long a, b;                  /* 64-bit: |a + b| <= 2e18 < 9.2e18 */
    scanf("%lld %lld", &a, &b);
    printf("%lld\n", a + b);
    return 0;
}
