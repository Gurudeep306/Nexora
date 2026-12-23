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
    int i = 0, j = 0, found = 0;
    while (i < n && j < m) {
        if (a[i] < b[j]) i++;
        else if (a[i] > b[j]) j++;
        else {
            printf(found ? " %lld" : "%lld", a[i]);
            found = 1;
            i++, j++;
        }
    }
    printf(found ? "\n" : "NONE\n");
    return 0;
}
