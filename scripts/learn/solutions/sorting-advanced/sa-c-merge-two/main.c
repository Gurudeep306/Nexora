#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    scanf("%d", &m);
    long long *b = malloc(sizeof(long long) * m);
    for (int i = 0; i < m; i++) scanf("%lld", &b[i]);
    int i = 0, j = 0, first = 1;
    while (i < n || j < m) {
        long long x;
        if (j >= m || (i < n && a[i] <= b[j])) x = a[i++];
        else x = b[j++];
        printf(first ? "%lld" : " %lld", x);
        first = 0;
    }
    printf("\n");
    return 0;
}
