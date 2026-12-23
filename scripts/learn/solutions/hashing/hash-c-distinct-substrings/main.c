#include <stdio.h>
#include <stdlib.h>

static char s[100005];
static unsigned long long keys[100005];

int cmp(const void *a, const void *b) {
    unsigned long long x = *(const unsigned long long *)a, y = *(const unsigned long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n, k;
    if (scanf("%d %d %100004s", &n, &k, s) != 3) return 0;
    const long long M1 = 1000000007LL, M2 = 998244353LL, B1 = 131, B2 = 137;
    long long p1 = 1, p2 = 1, h1 = 0, h2 = 0;
    for (int i = 0; i < k; i++) { p1 = p1 * B1 % M1; p2 = p2 * B2 % M2; }
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        h1 = (h1 * B1 + s[i]) % M1;
        h2 = (h2 * B2 + s[i]) % M2;
        if (i >= k) {
            h1 = ((h1 - s[i - k] * p1) % M1 + M1) % M1;
            h2 = ((h2 - s[i - k] * p2) % M2 + M2) % M2;
        }
        if (i >= k - 1) keys[cnt++] = (unsigned long long)h1 << 32 | (unsigned long long)h2;
    }
    qsort(keys, cnt, sizeof keys[0], cmp);
    int distinct = 0;
    for (int i = 0; i < cnt; i++) if (i == 0 || keys[i] != keys[i - 1]) distinct++;
    printf("%d\n", distinct);
    return 0;
}
