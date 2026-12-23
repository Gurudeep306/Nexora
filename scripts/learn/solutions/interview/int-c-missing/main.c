#include <stdio.h>

int main(void) {
    long long n, sum = 0, x;
    if (scanf("%lld", &n) != 1) return 0;
    for (long long i = 0; i < n; i++) { scanf("%lld", &x); sum += x; }
    printf("%lld\n", n * (n + 1) / 2 - sum);   /* the full 0..n sum minus what is there */
    return 0;
}
