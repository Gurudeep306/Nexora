#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *P = malloc(sizeof(long long) * (n + 1));
    P[0] = 0;
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); P[i + 1] = P[i] + x; }
    qsort(P, n + 1, sizeof(long long), cmp);
    int found = 0;
    for (int i = 1; i <= n; i++) if (P[i] == P[i - 1]) { found = 1; break; }
    puts(found ? "YES" : "NO");
    return 0;
}
