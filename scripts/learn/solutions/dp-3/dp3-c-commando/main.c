#include <stdio.h>

#define N 100001
typedef long long ll;
typedef __int128 L;
ll M[N], Bl[N];

int main(void) {
    int n, head = 0, tail = 1;                        /* line of j = 0: y = 0 */
    ll a, b, c, S = 0, dp = 0;
    scanf("%d %lld %lld %lld", &n, &a, &b, &c);
    for (int i = 0; i < n; i++) {
        ll x;
        scanf("%lld", &x);
        S += x;
        while (head + 1 < tail && M[head + 1] * S + Bl[head + 1] >= M[head] * S + Bl[head]) head++;
        dp = M[head] * S + Bl[head] + a * S * S + b * S + c;   /* the highest line at x = S */
        ll m = -2 * a * S, bb = dp + a * S * S - b * S;
        while (tail - head >= 2) {                    /* drop the last line if it is never on top */
            ll m1 = M[tail - 2], b1 = Bl[tail - 2], m2 = M[tail - 1], b2 = Bl[tail - 1];
            if ((L)(bb - b1) * (m2 - m1) >= (L)(b2 - b1) * (m - m1)) tail--;
            else break;
        }
        M[tail] = m; Bl[tail] = bb; tail++;
    }
    printf("%lld\n", dp);
    return 0;
}
