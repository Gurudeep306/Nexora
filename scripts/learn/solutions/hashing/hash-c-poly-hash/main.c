#include <stdio.h>
#include <string.h>

static char w[200005];

int main(void) {
    const long long MOD = 1000000007LL;
    int q;
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        scanf("%200000s", w);
        long long h = 0;
        for (char *p = w; *p; p++) h = (h * 31 + (*p - 'a' + 1)) % MOD;
        printf("%lld\n", h);
    }
    return 0;
}
