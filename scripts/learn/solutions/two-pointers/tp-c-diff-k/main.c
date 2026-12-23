#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int x = 0; x < n; x++) scanf("%lld", &a[x]);
    int i = 0, j = 1, found = 0;
    while (j < n) {
        if (i == j) { j++; continue; }
        long long d = a[j] - a[i];
        if (d == k) { found = 1; break; }
        if (d < k) j++; else i++;
    }
    puts(found ? "YES" : "NO");
    return 0;
}
