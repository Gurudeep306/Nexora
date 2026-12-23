#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long *st = malloc(sizeof(long long) * n), third = -(1LL << 62);
    int top = 0, found = 0;
    for (int i = n - 1; i >= 0 && !found; i--) {
        if (a[i] < third) { found = 1; break; }
        while (top > 0 && st[top - 1] < a[i]) third = st[--top];
        st[top++] = a[i];
    }
    puts(found ? "YES" : "NO");
    return 0;
}
