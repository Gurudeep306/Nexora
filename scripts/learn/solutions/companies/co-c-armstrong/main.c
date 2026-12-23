#include <stdio.h>

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) return 0;
    int k = 0;
    for (long long m = n; m > 0; m /= 10) k++;               /* digit count */
    long long sum = 0;
    for (long long m = n; m > 0; m /= 10) {
        long long d = m % 10, p = 1;
        for (int i = 0; i < k; i++) p *= d;                   /* d^k with integers */
        sum += p;
    }
    printf("%s\n", sum == n ? "YES" : "NO");
    return 0;
}
