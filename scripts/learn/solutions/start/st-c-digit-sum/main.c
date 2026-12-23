#include <stdio.h>

int main(void) {
    long long n;
    scanf("%lld", &n);
    long long s = 0;
    while (n > 0) {
        s += n % 10;     /* last digit */
        n /= 10;         /* drop it */
    }
    printf("%lld\n", s);
    return 0;
}
