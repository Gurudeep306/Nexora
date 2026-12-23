#include <stdio.h>
#include <stdlib.h>

typedef long long ll;
#define M1 67108859LL
#define M2 67108837LL
#define B1 131LL
#define B2 137LL

static char s[200005];
static ll keys[200005];

static int cmp(const void* a, const void* b) {
    ll x = *(const ll*)a, y = *(const ll*)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n, k;
    if (scanf("%d %d %200004s", &n, &k, s) != 3) return 0;
    ll h1 = 0, h2 = 0, top1 = 1, top2 = 1;
    for (int i = 0; i < k; i++) {
        h1 = (h1 * B1 + s[i]) % M1;
        h2 = (h2 * B2 + s[i]) % M2;
        if (i) { top1 = top1 * B1 % M1; top2 = top2 * B2 % M2; }
    }
    int m = 0;
    keys[m++] = h1 * M2 + h2;
    for (int i = k; i < n; i++) {   /* roll the window one letter right */
        h1 = (((h1 - s[i - k] * top1) % M1 + M1) * B1 + s[i]) % M1;
        h2 = (((h2 - s[i - k] * top2) % M2 + M2) * B2 + s[i]) % M2;
        keys[m++] = h1 * M2 + h2;
    }
    qsort(keys, m, sizeof(ll), cmp);
    int distinct = 0;
    for (int i = 0; i < m; i++) if (i == 0 || keys[i] != keys[i - 1]) distinct++;
    printf("%d\n", distinct);
    return 0;
}
