#include <stdio.h>

int main(void) {
    long long n;
    scanf("%lld", &n);
    long long r = 0;                 /* 64-bit: 1000000009 reversed is 9000000001 */
    while (n > 0) {
        r = r * 10 + n % 10;
        n /= 10;
    }
    printf("%lld\n", r);
    return 0;
}
