#include <stdio.h>
#include <stdlib.h>

typedef unsigned long long u64;
static u64 *hk; static long long *hv; static char *hu; static int hcap;
static u64 mix(u64 x) { x += 0x9e3779b97f4a7c15ULL; x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL; x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL; return x ^ (x >> 31); }
static void hinit(int n) { hcap = 1; while (hcap < 2 * n + 2) hcap <<= 1; hk = malloc(hcap * sizeof(u64)); hv = calloc(hcap, sizeof(long long)); hu = calloc(hcap, 1); }
/* slot of k, inserting it (value 0) when add is set; -1 if absent */
static int hslot(long long k, int add) {
    int i = (int)(mix((u64)k) & (u64)(hcap - 1));
    while (hu[i]) { if (hk[i] == (u64)k) return i; i = (i + 1) & (hcap - 1); }
    if (!add) return -1;
    hu[i] = 1; hk[i] = (u64)k; hv[i] = 0; return i;
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    hinit(n);
    int ok = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        int s = hslot(x, 0);
        if (s >= 0 && i - hv[s] <= k) ok = 1;
        if (s < 0) s = hslot(x, 1);
        hv[s] = i;
    }
    puts(ok ? "YES" : "NO");
    return 0;
}
