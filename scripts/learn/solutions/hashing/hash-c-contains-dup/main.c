#include <stdio.h>
#include <stdlib.h>

typedef unsigned long long u64;
static u64 *hk; static char *hu; static int hcap;
static u64 mix(u64 x) { x += 0x9e3779b97f4a7c15ULL; x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL; x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL; return x ^ (x >> 31); }
static void hinit(int n) { hcap = 1; while (hcap < 2 * n + 2) hcap <<= 1; hk = malloc(hcap * sizeof(u64)); hu = calloc(hcap, 1); }
/* adds k; returns 1 if it was already present */
static int hadd(long long k) {
    int i = (int)(mix((u64)k) & (u64)(hcap - 1));
    while (hu[i]) { if (hk[i] == (u64)k) return 1; i = (i + 1) & (hcap - 1); }
    hu[i] = 1; hk[i] = (u64)k; return 0;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    hinit(n);
    int dup = 0;
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); if (hadd(x)) dup = 1; }
    puts(dup ? "YES" : "NO");
    return 0;
}
