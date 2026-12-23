#include <stdio.h>

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) return 0;
    int prime = n >= 2 && (n == 2 || n % 2 != 0);
    for (long long d = 3; prime && d * d <= n; d += 2)   /* a factor <= sqrt(n) exists if n is composite */
        if (n % d == 0) prime = 0;
    printf("%s\n", prime ? "YES" : "NO");
    return 0;
}
