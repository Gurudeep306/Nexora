#include <stdio.h>
#include <stdlib.h>

typedef unsigned long long u64;
static u64 *hk; static int *hv; static char *hu; static int hcap;
static u64 mix(u64 x) { x += 0x9e3779b97f4a7c15ULL; x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL; x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL; return x ^ (x >> 31); }
static int *count_of(long long k) {      /* pointer to k's count, created at 0 */
    int i = (int)(mix((u64)k) & (u64)(hcap - 1));
    while (hu[i]) { if (hk[i] == (u64)k) return &hv[i]; i = (i + 1) & (hcap - 1); }
    hu[i] = 1; hk[i] = (u64)k; hv[i] = 0; return &hv[i];
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    hcap = 1; while (hcap < 2 * n + 2) hcap <<= 1;
    hk = malloc(hcap * sizeof(u64)); hv = calloc(hcap, sizeof(int)); hu = calloc(hcap, 1);
    long long *ff = calloc(n + 2, sizeof(long long));
    long long best = 0, maxf = 0;
    for (long long L = 1; L <= n; L++) {
        long long x;
        scanf("%lld", &x);
        int *c = count_of(x);
        ff[*c]--;
        (*c)++;
        ff[*c]++;
        if (*c > maxf) maxf = *c;
        if (maxf == 1 || ff[maxf] * maxf + 1 == L
            || (ff[maxf] == 1 && ff[maxf - 1] * (maxf - 1) + maxf == L))
            best = L;
    }
    printf("%lld\n", best);
    return 0;
}
