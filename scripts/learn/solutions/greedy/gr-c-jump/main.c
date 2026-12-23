#include <stdio.h>

int main(void) {
    int n, ok = 1;
    long long reach = 0, a;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%lld", &a);
        if (i > reach) { ok = 0; break; }       /* square i is cut off */
        if (i + a > reach) reach = i + a;
    }
    puts(ok ? "YES" : "NO");
    return 0;
}
