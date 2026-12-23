#include <stdio.h>

int main(void) {
    long long n;
    scanf("%lld", &n);
    if (n < 0) n = -n;
    int d = 0;
    do {                 /* do-while: 0 still counts as one digit */
        d++;
        n /= 10;
    } while (n > 0);
    printf("%d\n", d);
    return 0;
}
