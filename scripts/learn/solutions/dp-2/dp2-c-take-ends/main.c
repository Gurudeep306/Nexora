#include <stdio.h>

long long a[2005], diff[2005];

int main(void) {
    int n;
    long long S = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); S += a[i]; diff[i] = a[i]; }
    for (int len = 2; len <= n; len++)
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            /* diff[i]: row i..j-1, diff[i + 1]: row i+1..j */
            long long l = a[i] - diff[i + 1], r = a[j] - diff[i];
            diff[i] = l > r ? l : r;                       /* take left / take right */
        }
    printf("%lld\n", (S + diff[0]) / 2);
    return 0;
}
