#include <stdio.h>
#include <stdlib.h>

static int n, a[8], cur[8], used[8], len = 0;

static int cmp(const void* x, const void* y) { return *(const int*)x - *(const int*)y; }

static void go(void) {
    if (len == n) {
        for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", cur[i]);
        putchar('\n'); return;
    }
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        used[i] = 1; cur[len++] = a[i];           /* choose */
        go();                                     /* explore */
        len--; used[i] = 0;                       /* un-choose */
    }
}

int main(void) {
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    int f = 1;
    for (int i = 2; i <= n; i++) f *= i;
    printf("%d\n", f);
    go();
    return 0;
}
