#include <stdio.h>

int main(void) {
    int n;
    long long p;
    scanf("%d %lld", &n, &p);
    long long hold = -p, freec = 0;
    for (int d = 1; d < n; d++) {
        scanf("%lld", &p);
        long long h = hold > freec - p ? hold : freec - p;   /* keep, or buy today */
        long long f = freec > hold + p ? freec : hold + p;   /* stay out, or sell today */
        hold = h; freec = f;
    }
    printf("%lld\n", freec);
    return 0;
}
