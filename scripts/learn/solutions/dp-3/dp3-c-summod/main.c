#include <stdio.h>
#include <string.h>

typedef long long ll;
ll fr[20][100];                          /* fr[t][r]: t free digits with sum ≡ r */

ll upto(ll N, int k) {                   /* numbers in [0, N] with digit sum divisible by k */
    if (N < 0) return 0;
    char D[24];
    sprintf(D, "%lld", N);
    int L = strlen(D);
    memset(fr, 0, sizeof fr);
    fr[0][0] = 1;
    for (int t = 1; t < L; t++)
        for (int r = 0; r < k; r++)
            if (fr[t - 1][r])
                for (int d = 0; d < 10; d++) fr[t][(r + d) % k] += fr[t - 1][r];
    ll tot = 0;
    int used = 0;
    for (int i = 0; i < L; i++) {
        int dig = D[i] - '0', tail = L - 1 - i;
        for (int d = 0; d < dig; d++) tot += fr[tail][((-(used + d)) % k + k) % k];
        used += dig;
    }
    return tot + (used % k == 0);        /* N itself */
}

int main(void) {
    int q;
    scanf("%d", &q);
    while (q--) {
        ll a, b;
        int k;
        scanf("%lld %lld %d", &a, &b, &k);
        printf("%lld\n", upto(b, k) - upto(a - 1, k));
    }
    return 0;
}
