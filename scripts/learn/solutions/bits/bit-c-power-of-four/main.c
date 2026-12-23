#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long n;
        scanf("%lld", &n);
        int ok = n > 0 && (n & (n - 1)) == 0 && (n & 0x5555555555555555LL);
        puts(ok ? "YES" : "NO");
    }
    return 0;
}
