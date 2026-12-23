#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    static long long s[2000];
    for (int t = 0; t < n; t++) {
        long long x;
        scanf("%lld", &x);
        int j = t - 1;
        while (j >= 0 && s[j] > x) { s[j + 1] = s[j]; j--; }
        s[j + 1] = x;
        printf(t + 1 < n ? "%lld " : "%lld\n", s[t / 2]);
    }
    return 0;
}
