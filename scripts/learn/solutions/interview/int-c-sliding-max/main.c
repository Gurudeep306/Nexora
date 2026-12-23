#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    int *dq = malloc(sizeof(int) * n), head = 0, tail = 0, first = 1;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int i = 0; i < n; i++) {
        while (tail > head && a[dq[tail - 1]] <= a[i]) tail--;   /* can never win again */
        dq[tail++] = i;
        if (dq[head] <= i - k) head++;                           /* left the window */
        if (i >= k - 1) { printf(first ? "%lld" : " %lld", a[dq[head]]); first = 0; }
    }
    printf("\n");
    free(a); free(dq);
    return 0;
}
