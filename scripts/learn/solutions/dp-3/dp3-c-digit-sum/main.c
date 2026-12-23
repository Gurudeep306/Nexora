#include <stdio.h>
#include <string.h>

typedef long long ll;
ll W[19][172];          /* W[t][s]: strings of t free digits with digit sum s */

ll upto(ll N, int S) {  /* numbers in [0, N] with digit sum S */
    if (N < 0) return 0;
    char D[24];
    sprintf(D, "%lld", N);
    int L = strlen(D), used = 0;
    ll tot = 0;
    for (int i = 0; i < L; i++) {
        int dig = D[i] - '0', tail = L - 1 - i;
        for (int d = 0; d < dig; d++) {           /* a smaller digit here frees the tail */
            int need = S - used - d;
            if (need >= 0 && need <= 9 * tail) tot += W[tail][need];
        }
        used += dig;
        if (used > S) return tot;
    }
    return tot + (used == S);                     /* N itself */
}

int main(void) {
    W[0][0] = 1;
    for (int t = 1; t < 19; t++)
        for (int s = 0; s <= 171; s++)
            for (int d = 0; d <= 9 && d <= s; d++) W[t][s] += W[t - 1][s - d];
    int q;
    scanf("%d", &q);
    while (q--) {
        ll a, b;
        int S;
        scanf("%lld %lld %d", &a, &b, &S);
        printf("%lld\n", upto(b, S) - upto(a - 1, S));
    }
    return 0;
}
