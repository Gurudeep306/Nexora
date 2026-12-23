#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long *res = malloc(sizeof(long long) * n);
    int *st = malloc(sizeof(int) * n), top = 0;
    for (int i = 0; i < n; i++) res[i] = -1;
    for (int k = 0; k < 2 * n; k++) {
        int i = k % n;
        while (top > 0 && a[st[top - 1]] < a[i]) res[st[--top]] = a[i];
        if (k < n) st[top++] = i;
    }
    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", res[i]);
    putchar('\n');
    return 0;
}
