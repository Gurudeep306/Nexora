#include <stdio.h>

long long mx(long long a, long long b) { return a > b ? a : b; }

int main(void) {
    int n;
    scanf("%d", &n);
    long long s = 0, h = 0, r = 0;              /* best ending with swim, hike, read */
    for (int d = 0; d < n; d++) {
        long long a, b, c;
        scanf("%lld %lld %lld", &a, &b, &c);
        long long ns = a + mx(h, r), nh = b + mx(s, r), nr = c + mx(s, h);   /* never twice */
        s = ns; h = nh; r = nr;
    }
    printf("%lld\n", mx(s, mx(h, r)));
    return 0;
}
