#include <stdio.h>

#define N 200000
typedef long long ll;
typedef __int128 L;
ll h[N], M[N], B[N], dp[N];
int hull[N];

int main(void) {
    int n, head = 0, tail = 0;
    ll C;
    scanf("%d %lld", &n, &C);
    for (int i = 0; i < n; i++) scanf("%lld", &h[i]);
    M[0] = -2 * h[0]; B[0] = h[0] * h[0];             /* lower hull, slopes falling */
    hull[tail++] = 0;
    for (int i = 1; i < n; i++) {
        ll x = h[i];
        while (head + 1 < tail && M[hull[head + 1]] * x + B[hull[head + 1]] <= M[hull[head]] * x + B[hull[head]]) head++;
        int j = hull[head];
        dp[i] = x * x + C + M[j] * x + B[j];          /* the lowest line at x = h[i] */
        M[i] = -2 * x; B[i] = dp[i] + x * x;
        while (tail - head >= 2) {                    /* drop the last line if it is never lowest */
            int a = hull[tail - 2], b = hull[tail - 1];
            if ((L)(B[i] - B[a]) * (M[a] - M[b]) <= (L)(B[b] - B[a]) * (M[a] - M[i])) tail--;
            else break;
        }
        hull[tail++] = i;
    }
    printf("%lld\n", dp[n - 1]);
    return 0;
}
