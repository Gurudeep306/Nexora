#include <stdio.h>

int main(void) {
    unsigned long long n, r = 0, m;   /* unsigned: a 19-digit reverse can pass 9.2e18 */
    scanf("%llu", &n);
    m = n;
    while (m > 0) {
        r = r * 10 + m % 10;
        m /= 10;
    }
    printf("%s\n", r == n ? "YES" : "NO");
    return 0;
}
