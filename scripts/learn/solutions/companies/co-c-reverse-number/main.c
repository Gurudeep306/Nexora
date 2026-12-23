#include <stdio.h>

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) return 0;
    long long rev = 0;
    while (n > 0) { rev = rev * 10 + n % 10; n /= 10; }   /* move the last digit onto rev */
    printf("%lld\n", rev);
    return 0;
}
