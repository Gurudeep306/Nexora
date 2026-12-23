#include <stdio.h>

static long long r[200005], c[200005];

int main(void) {
    int n; long long total = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { scanf("%lld", &r[i]); c[i] = 1; }
    for (int i = 1; i < n; i++)
        if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;           /* left rule */
    for (int i = n - 2; i >= 0; i--)
        if (r[i] > r[i + 1] && c[i + 1] + 1 > c[i]) c[i] = c[i + 1] + 1;   /* right rule */
    for (int i = 0; i < n; i++) total += c[i];
    printf("%lld\n", total);
    return 0;
}
