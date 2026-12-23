#include <stdio.h>

int main(void) {
    unsigned long long n;
    if (scanf("%llu", &n) != 1) return 0;
    int sum = 0;
    while (n > 0) { sum += n % 10; n /= 10; }   /* take the last digit, drop it */
    printf("%d\n", sum);
    return 0;
}
