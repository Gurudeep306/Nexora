#include <stdio.h>
#include <stdlib.h>

static int gcd(int a, int b) { while (b) { int t = a % b; a = b; b = t; } return a; }

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n), *pre = malloc(sizeof(int) * (n + 1)), *ans = malloc(sizeof(int) * n);
    pre[0] = 0;
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); pre[i + 1] = gcd(pre[i], a[i]); }
    int suf = 0;
    for (int i = n - 1; i >= 0; i--) { ans[i] = gcd(pre[i], suf); suf = gcd(suf, a[i]); }
    for (int i = 0; i < n; i++) printf(i + 1 < n ? "%d " : "%d\n", ans[i]);
    return 0;
}
