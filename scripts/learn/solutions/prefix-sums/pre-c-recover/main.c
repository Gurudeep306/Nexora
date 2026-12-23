#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long prev = 0;
    for (int i = 0; i < n; i++) {
        long long s;
        scanf("%lld", &s);
        printf(i + 1 < n ? "%lld " : "%lld\n", s - prev);
        prev = s;
    }
    return 0;
}
