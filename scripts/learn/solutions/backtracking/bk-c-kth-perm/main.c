#include <stdio.h>

int main(void) {
    int n;
    unsigned long long k, fact[21];
    scanf("%d %llu", &n, &k);
    fact[0] = 1;
    for (int i = 1; i <= n; i++) fact[i] = fact[i - 1] * i;
    int items[21], cnt = n;
    for (int i = 0; i < n; i++) items[i] = i + 1;
    k--;                                          /* count from 0 */
    for (int m = n; m >= 1; m--) {
        int q = (int)(k / fact[m - 1]);           /* whole blocks to skip */
        k %= fact[m - 1];
        printf(m > 1 ? "%d " : "%d\n", items[q]);
        for (int j = q; j + 1 < cnt; j++) items[j] = items[j + 1];
        cnt--;
    }
    return 0;
}
