#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long l, r;
        scanf("%lld %lld", &l, &r);
        int s = 0;
        while (l != r) { l >>= 1; r >>= 1; s++; }
        printf("%lld\n", l << s);
    }
    return 0;
}
