#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* buckets of width t + 1 in an open-addressing hash table (at most k live entries) */
#define HS (1 << 18)
#define EMPTY 0
#define LIVE 1
#define GONE 2

long long a[100005];
long long hkey[HS], hval[HS];
char hstate[HS];

unsigned slot(long long b) { return (unsigned)(((unsigned long long)b * 11400714819323198485ULL) >> 46); }

int find(long long b) { /* index of bucket b, or -1 */
    for (unsigned i = slot(b);; i = (i + 1) & (HS - 1)) {
        if (hstate[i] == EMPTY) return -1;
        if (hstate[i] == LIVE && hkey[i] == b) return (int)i;
    }
}

void put(long long b, long long x) { /* b is known to be absent */
    unsigned i = slot(b);
    while (hstate[i] == LIVE) i = (i + 1) & (HS - 1);
    hstate[i] = LIVE;
    hkey[i] = b;
    hval[i] = x;
}

long long bucket_of(long long x, long long w) { return x >= 0 ? x / w : -((-x + w - 1) / w); }

int main(void) {
    int n;
    long long k, t;
    if (scanf("%d %lld %lld", &n, &k, &t) != 3) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long w = t + 1;
    for (int i = 0; i < n; i++) {
        long long x = a[i], b = bucket_of(x, w);
        if (find(b) >= 0) { printf("YES\n"); return 0; }
        for (int d = -1; d <= 1; d += 2) {
            int j = find(b + d);
            if (j >= 0 && llabs(hval[j] - x) <= t) { printf("YES\n"); return 0; }
        }
        put(b, x);
        if (i >= k) hstate[find(bucket_of(a[i - k], w))] = GONE;
    }
    printf("NO\n");
    return 0;
}
