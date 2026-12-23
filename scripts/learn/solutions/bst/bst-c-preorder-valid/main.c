#include <stdio.h>
#include <stdlib.h>
#include <string.h>

long long st[100005];

int main(void) {
    int n, top = 0, ok = 1, has_low = 0;
    long long low = 0;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        if (has_low && x < low) ok = 0;
        while (top > 0 && st[top - 1] < x) { low = st[--top]; has_low = 1; }
        st[top++] = x;
    }
    printf(ok ? "YES\n" : "NO\n");
    return 0;
}
