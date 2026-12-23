#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

/* open-addressing hash map: running sum -> how many prefixes on the current path */
#define HSIZE (1 << 18)  /* more slots than nodes: every running sum fits */
long long hkey[HSIZE];
int hcnt[HSIZE], hused[HSIZE];
long long K, cnt = 0;

static unsigned slot(long long key) {
    unsigned long long h = (unsigned long long)key * 0x9E3779B97F4A7C15ULL;
    unsigned i = (unsigned)(h >> 46) & (HSIZE - 1);
    while (hused[i] && hkey[i] != key) i = (i + 1) & (HSIZE - 1);
    return i;
}

static int get(long long key) {
    unsigned i = slot(key);
    return hused[i] ? hcnt[i] : 0;
}

static void add(long long key, int d) {
    unsigned i = slot(key);
    if (!hused[i]) { hused[i] = 1; hkey[i] = key; hcnt[i] = 0; }
    hcnt[i] += d;  /* entries are never removed, only counted down to 0 */
}

void walk(int x, long long run) {
    run += val[x];
    cnt += get(run - K);
    add(run, 1);
    if (L[x]) walk(L[x], run);
    if (R[x]) walk(R[x], run);
    add(run, -1);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    scanf("%lld", &K);
    add(0, 1);
    walk(1, 0);
    printf("%lld\n", cnt);
    return 0;
}
