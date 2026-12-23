#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long S;
    if (scanf("%d %lld", &n, &S) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n), s = 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int l = 0, best = 0;
    for (int r = 0; r < n; r++) {
        s += a[r];
        while (s > S) s -= a[l++];
        if (r - l + 1 > best) best = r - l + 1;
    }
    printf("%d\n", best);
    return 0;
}
