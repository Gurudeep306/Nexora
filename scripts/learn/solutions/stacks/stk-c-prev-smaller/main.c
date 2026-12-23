#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long *res = malloc(sizeof(long long) * n), *st = malloc(sizeof(long long) * n);
    int top = 0;
    for (int i = 0; i < n; i++) {
        while (top > 0 && st[top - 1] >= a[i]) top--;
        res[i] = top == 0 ? -1 : st[top - 1];
        st[top++] = a[i];
    }
    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", res[i]);
    putchar('\n');
    return 0;
}
