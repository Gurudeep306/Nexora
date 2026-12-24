#include <stdio.h>
#include <stdlib.h>
#include <string.h>

long long a[100005];
int slo[200010], shi[200010];

int main(void) {
    int n, top = 0, first = 1;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    slo[top] = 0; shi[top++] = n - 1;
    while (top > 0) {
        top--;
        int lo = slo[top], hi = shi[top];
        if (lo > hi) continue;
        int m = (lo + hi) / 2;
        printf(first ? "%lld" : " %lld", a[m]);
        first = 0;
        slo[top] = m + 1; shi[top++] = hi; /* right pushed first, so the left range comes out first */
        slo[top] = lo; shi[top++] = m - 1;
    }
    printf("\n");
    return 0;
}
