#include <stdio.h>
#include <stdlib.h>

static int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }
int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *x = malloc(sizeof(int) * n), *y = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &x[i], &y[i]);
    if (n <= 2) { printf("%d\n", n); return 0; }
    long long *k = malloc(sizeof(long long) * n);
    int best = 0;
    for (int i = 0; i < n; i++) {
        int m = 0;
        for (int j = 0; j < n; j++) {
            if (j == i) continue;
            int dx = x[j] - x[i], dy = y[j] - y[i];
            int g = gcd(abs(dx), abs(dy));
            dx /= g; dy /= g;
            if (dx < 0 || (dx == 0 && dy < 0)) { dx = -dx; dy = -dy; }
            k[m++] = (long long)dx * 100000 + (dy + 50000);
        }
        qsort(k, m, sizeof(long long), cmp);          /* equal directions become runs */
        for (int a = 0; a < m;) { int b = a; while (b < m && k[b] == k[a]) b++; if (b - a + 1 > best) best = b - a + 1; a = b; }
    }
    printf("%d\n", best);
    return 0;
}
