#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, p;
    if (scanf("%d %d", &n, &p) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long x = a[p];
    int ans = 0;
    for (int i = 0; i < n; i++)
        if (a[i] < x || (a[i] == x && i < p)) ans++;
    printf("%d\n", ans);
    return 0;
}
