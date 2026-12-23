#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int *st = malloc(sizeof(int) * (n + 1)), top = 0;
    long long best = 0;
    for (int i = 0; i <= n; i++) {
        long long h = i == n ? 0 : a[i];
        while (top > 0 && a[st[top - 1]] >= h) {
            long long height = a[st[--top]];
            long long width = top == 0 ? i : i - st[top - 1] - 1;
            if (height * width > best) best = height * width;
        }
        st[top++] = i;
    }
    printf("%lld\n", best);
    return 0;
}
