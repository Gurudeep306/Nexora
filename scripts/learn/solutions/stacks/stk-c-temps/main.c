#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long *res = calloc(n, sizeof(long long));
    int *st = malloc(sizeof(int) * n), top = 0;
    for (int i = 0; i < n; i++) {
        while (top > 0 && a[st[top - 1]] < a[i]) { int j = st[--top]; res[j] = i - j; }
        st[top++] = i;
    }
    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", res[i]);
    putchar('\n');
    return 0;
}
