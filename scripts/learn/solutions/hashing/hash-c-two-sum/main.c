#include <stdio.h>
#include <stdlib.h>

typedef unsigned long long u64;
static u64 *hk; static int *hv; static char *hu; static int hcap;
static u64 mix(u64 x) { x += 0x9e3779b97f4a7c15ULL; x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL; x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL; return x ^ (x >> 31); }
static int find(long long k) {
    int i = (int)(mix((u64)k) & (u64)(hcap - 1));
    while (hu[i]) { if (hk[i] == (u64)k) return hv[i]; i = (i + 1) & (hcap - 1); }
    return -1;
}
static void put_first(long long k, int v) {      /* keeps an existing value */
    int i = (int)(mix((u64)k) & (u64)(hcap - 1));
    while (hu[i]) { if (hk[i] == (u64)k) return; i = (i + 1) & (hcap - 1); }
    hu[i] = 1; hk[i] = (u64)k; hv[i] = v;
}

int main(void) {
    int n;
    long long t;
    if (scanf("%d %lld", &n, &t) != 2) return 0;
    hcap = 1; while (hcap < 2 * n + 2) hcap <<= 1;
    hk = malloc(hcap * sizeof(u64)); hv = malloc(hcap * sizeof(int)); hu = calloc(hcap, 1);
    for (int j = 0; j < n; j++) {
        long long x;
        scanf("%lld", &x);
        int i = find(t - x);
        if (i >= 0) { printf("%d %d\n", i, j); return 0; }
        put_first(x, j);
    }
    puts("-1");
    return 0;
}
