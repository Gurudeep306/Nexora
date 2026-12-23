#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    const long long MOD = 1000000007LL;
    long long *L = malloc(sizeof(long long) * n), *R = malloc(sizeof(long long) * n);
    int *st = malloc(sizeof(int) * n), top = 0;
    for (int i = 0; i < n; i++) {
        while (top > 0 && a[st[top - 1]] >= a[i]) top--;
        L[i] = i - (top == 0 ? -1 : st[top - 1]);
        st[top++] = i;
    }
    top = 0;
    for (int i = n - 1; i >= 0; i--) {
        while (top > 0 && a[st[top - 1]] > a[i]) top--;
        R[i] = (top == 0 ? n : st[top - 1]) - i;
        st[top++] = i;
    }
    long long total = 0;
    for (int i = 0; i < n; i++) total = (total + a[i] % MOD * ((L[i] * R[i]) % MOD)) % MOD;
    printf("%lld\n", total);
    return 0;
}
