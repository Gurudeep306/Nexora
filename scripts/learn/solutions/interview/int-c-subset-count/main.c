#include <stdio.h>

static int n;
static long long k, a[20], cnt = 0;

static void go(int i, long long sum) {     /* decide player i: out, then in */
    if (i == n) { if (sum == k) cnt++; return; }
    go(i + 1, sum);
    go(i + 1, sum + a[i]);
}

int main(void) {
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    go(0, 0);
    if (k == 0) cnt--;                       /* the empty group does not count */
    printf("%lld\n", cnt);
    return 0;
}
