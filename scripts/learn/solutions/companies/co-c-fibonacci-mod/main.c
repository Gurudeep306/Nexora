#include <stdio.h>

int main(void) {
    const long long M = 1000000007LL;
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long a = 0, b = 1;                 /* F(k), F(k + 1) */
    for (int i = 0; i < n; i++) { long long c = (a + b) % M; a = b; b = c; }
    printf("%lld\n", a);
    return 0;
}
