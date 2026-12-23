#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long prev, x;
    scanf("%lld", &prev);
    int ok = 1;
    for (int i = 1; i < n; i++) {
        scanf("%lld", &x);
        if (prev > x) ok = 0;
        prev = x;
    }
    printf(ok ? "YES\n" : "NO\n");
    return 0;
}
