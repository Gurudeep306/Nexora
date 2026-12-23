#include <stdio.h>
#include <stdlib.h>

static long long key(long long u, long long v) {
    if (u > v) { long long t = u; u = v; v = t; }
    return (u << 31) | v; /* one 64-bit key per unordered pair */
}

static int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    long long n;
    int m;
    if (scanf("%lld %d", &n, &m) != 2) return 0;
    long long *keys = malloc(sizeof(long long) * (m + 1));
    for (int i = 0; i < m; i++) {
        long long u, v;
        scanf("%lld %lld", &u, &v);
        keys[i] = key(u, v);
    }
    qsort(keys, m, sizeof(long long), cmp);
    int q;
    scanf("%d", &q);
    while (q--) {
        long long u, v;
        scanf("%lld %lld", &u, &v);
        long long k = key(u, v);
        int lo = 0, hi = m - 1, found = 0;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (keys[mid] == k) { found = 1; break; }
            if (keys[mid] < k) lo = mid + 1; else hi = mid - 1;
        }
        puts(found ? "YES" : "NO");
    }
    free(keys);
    return 0;
}
