#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    int *dq = malloc(sizeof(int) * n), h = 0, t = 0, first = 1;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int r = 0; r < n; r++) {
        while (t > h && a[dq[t - 1]] >= a[r]) t--;
        dq[t++] = r;
        if (dq[h] == r - k) h++;
        if (r >= k - 1) { printf(first ? "%lld" : " %lld", a[dq[h]]); first = 0; }
    }
    printf("\n");
    return 0;
}
