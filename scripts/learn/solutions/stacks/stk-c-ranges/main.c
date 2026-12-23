#include <stdio.h>
#include <stdlib.h>

static long long sum_min(const long long *b, int n) {
    long long *L = malloc(sizeof(long long) * n), *R = malloc(sizeof(long long) * n);
    int *st = malloc(sizeof(int) * n), top = 0;
    for (int i = 0; i < n; i++) {
        while (top > 0 && b[st[top - 1]] >= b[i]) top--;
        L[i] = i - (top == 0 ? -1 : st[top - 1]);
        st[top++] = i;
    }
    top = 0;
    for (int i = n - 1; i >= 0; i--) {
        while (top > 0 && b[st[top - 1]] > b[i]) top--;
        R[i] = (top == 0 ? n : st[top - 1]) - i;
        st[top++] = i;
    }
    long long s = 0;
    for (int i = 0; i < n; i++) s += b[i] * L[i] * R[i];
    free(L); free(R); free(st);
    return s;
}

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long *neg = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) neg[i] = -a[i];
    printf("%lld\n", -sum_min(neg, n) - sum_min(a, n));
    return 0;
}
