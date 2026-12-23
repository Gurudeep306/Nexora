#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef long long ll;
#define M1 67108859LL
#define M2 67108837LL
#define B1 131LL
#define B2 137LL

static char s[100005];
static ll h1[100005], h2[100005], p1[100005], p2[100005], keys[100005];
static int n;

static int cmp(const void* a, const void* b) {
    ll x = *(const ll*)a, y = *(const ll*)b;
    return (x > y) - (x < y);
}

static int repeats(int L) {   /* does some window of length L occur twice? */
    int m = 0;
    for (int i = 0; i + L <= n; i++) {
        ll a = ((h1[i + L] - h1[i] * p1[L]) % M1 + M1) % M1;
        ll b = ((h2[i + L] - h2[i] * p2[L]) % M2 + M2) % M2;
        keys[m++] = a * M2 + b;
    }
    qsort(keys, m, sizeof(ll), cmp);
    for (int i = 1; i < m; i++) if (keys[i] == keys[i - 1]) return 1;
    return 0;
}

int main(void) {
    if (scanf("%100004s", s) != 1) return 0;
    n = strlen(s);
    p1[0] = p2[0] = 1;
    for (int i = 0; i < n; i++) {
        h1[i + 1] = (h1[i] * B1 + s[i]) % M1;
        h2[i + 1] = (h2[i] * B2 + s[i]) % M2;
        p1[i + 1] = p1[i] * B1 % M1;
        p2[i + 1] = p2[i] * B2 % M2;
    }
    int lo = 0, hi = n - 1;   /* repeats(lo) is true */
    while (lo < hi) {
        int mid = (lo + hi + 1) / 2;
        if (repeats(mid)) lo = mid;
        else hi = mid - 1;
    }
    printf("%d\n", lo);
    return 0;
}
