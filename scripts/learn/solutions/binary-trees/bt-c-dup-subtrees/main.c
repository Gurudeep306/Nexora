#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

/* open-addressing hash map: (left id, value, right id) -> id */
#define HSIZE (1 << 18)
int hused[HSIZE], hl[HSIZE], hr[HSIZE], hid[HSIZE];
long long hv[HSIZE];
int sid[MAXN], cnt[MAXN], nextId = 0;

int idOf(int l, long long v, int r) {
    unsigned long long h = ((unsigned long long)l * 1000003ULL) ^ ((unsigned long long)v * 0x9E3779B97F4A7C15ULL) ^ ((unsigned long long)r * 998244353ULL);
    unsigned i = (unsigned)(h ^ (h >> 29)) & (HSIZE - 1);
    while (hused[i]) {
        if (hl[i] == l && hv[i] == v && hr[i] == r) return hid[i];
        i = (i + 1) & (HSIZE - 1);
    }
    hused[i] = 1; hl[i] = l; hv[i] = v; hr[i] = r; hid[i] = ++nextId;
    return nextId;
}

void go(int x) {
    if (x == 0) return;
    go(L[x]);
    go(R[x]);
    sid[x] = idOf(sid[L[x]], val[x], sid[R[x]]);
    cnt[sid[x]]++;
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    go(1);
    int answer = 0;
    for (int i = 1; i <= nextId; i++) if (cnt[i] >= 2) answer++;
    printf("%d\n", answer);
    return 0;
}
