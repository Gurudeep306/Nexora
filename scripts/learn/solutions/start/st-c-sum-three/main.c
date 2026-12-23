#include <stdio.h>

int main(void) {
    long long a, b, c;          /* 64-bit: the sum can reach 3e9 */
    scanf("%lld %lld %lld", &a, &b, &c);
    printf("%lld\n", a + b + c);
    return 0;
}
