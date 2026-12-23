#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long n;
        scanf("%lld", &n);
        puts(n > 0 && (n & (n - 1)) == 0 ? "YES" : "NO");
    }
    return 0;
}
