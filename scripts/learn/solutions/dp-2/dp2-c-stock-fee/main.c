#include <stdio.h>

int main(void) {
    int n;
    long long f, p;
    scanf("%d %lld %lld", &n, &f, &p);
    long long hold = -p, freec = 0;
    for (int d = 1; d < n; d++) {
        scanf("%lld", &p);
        long long h = hold > freec - p ? hold : freec - p;           /* keep, or buy */
        long long g = freec > hold + p - f ? freec : hold + p - f;   /* stay out, or sell */
        hold = h; freec = g;
    }
    printf("%lld\n", freec);
    return 0;
}
