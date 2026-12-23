#include <stdio.h>

int main(void) {
    long long n;
    scanf("%lld", &n);
    for (int i = 1; i <= 10; i++) printf("%lld * %d = %lld\n", n, i, n * i);
    return 0;
}
