#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long best[60] = {0};
    best[1] = 1;
    for (int i = 2; i <= n; i++)
        for (int j = 1; j < i; j++) {        /* first part j; the rest whole or split */
            long long rest = (i - j) > best[i - j] ? (i - j) : best[i - j];
            if (j * rest > best[i]) best[i] = j * rest;
        }
    printf("%lld\n", best[n]);
    return 0;
}
