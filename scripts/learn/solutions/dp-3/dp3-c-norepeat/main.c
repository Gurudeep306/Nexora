#include <stdio.h>
#include <string.h>

typedef long long ll;
ll P9[20];

ll upto(ll N) {                          /* numbers in [0, N] with no twin digits */
    if (N < 0) return 0;
    char D[24];
    sprintf(D, "%lld", N);
    int L = strlen(D);
    ll tot = 1;                          /* the number 0 */
    for (int len = 1; len < L; len++) tot += P9[len];
    for (int i = 0; i < L; i++) {
        int dig = D[i] - '0', tail = L - 1 - i;
        for (int d = (i == 0 ? 1 : 0); d < dig; d++)
            if (i == 0 || d != D[i - 1] - '0') tot += P9[tail];
        if (i > 0 && D[i] == D[i - 1]) return tot;   /* N's own prefix has a twin */
    }
    return tot + (N > 0);                /* N itself (0 was counted already) */
}

int main(void) {
    P9[0] = 1;
    for (int i = 1; i < 20; i++) P9[i] = P9[i - 1] * 9;
    int q;
    scanf("%d", &q);
    while (q--) {
        ll a, b;
        scanf("%lld %lld", &a, &b);
        printf("%lld\n", upto(b) - upto(a - 1));
    }
    return 0;
}
