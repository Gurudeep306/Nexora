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
    int i = 0, j = 0, any = 0;
    while (i < n && j < m) {
        if (a[i] == b[j]) { printf(any ? " %lld" : "%lld", a[i]); any = 1; i++; j++; }   /* one copy from each */
        else if (a[i] < b[j]) i++;        /* a[i] has no partner left in b */
        else j++;
    }
    printf(any ? "\n" : "NONE\n");
    free(a); free(b);
    return 0;
}
