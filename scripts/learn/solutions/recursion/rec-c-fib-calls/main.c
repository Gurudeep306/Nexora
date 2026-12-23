#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long f[95], c[95];
    f[0] = 0; f[1] = 1; c[0] = c[1] = 1;
    for (int i = 2; i <= n; i++) {
        f[i] = f[i - 1] + f[i - 2];
        c[i] = 1 + c[i - 1] + c[i - 2];   /* this call + both subtrees */
    }
    printf("%lld %lld\n", f[n], c[n]);
    return 0;
}
