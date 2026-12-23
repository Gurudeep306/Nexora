#include <stdio.h>
#include <stdlib.h>

static int n, a[16], cur[16], len = 0;

static int cmp(const void* x, const void* y) { return *(const int*)x - *(const int*)y; }

static void go(int start) {
    if (len > 0) {                                        /* every node is a subset */
        for (int i = 0; i < len; i++) printf(i ? " %d" : "%d", cur[i]);
        putchar('\n');
    }
    for (int i = start; i < n; i++) {
        cur[len++] = a[i];
        go(i + 1);
        len--;
    }
}

int main(void) {
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    printf("%d\n", (1 << n) - 1);
    go(0);
    return 0;
}
