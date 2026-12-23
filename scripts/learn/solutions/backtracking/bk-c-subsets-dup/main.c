#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int n, a[16], cur[16], len = 0, cnt = 0, used = 0;
static char out[1 << 20];

static int cmp(const void* x, const void* y) { return *(const int*)x - *(const int*)y; }

static void go(int start) {
    if (len > 0) {
        for (int i = 0; i < len; i++) used += sprintf(out + used, i ? " %d" : "%d", cur[i]);
        out[used++] = '\n'; cnt++;
    }
    for (int i = start; i < n; i++) {
        if (i > start && a[i] == a[i - 1]) continue;      /* same value at this level */
        cur[len++] = a[i];
        go(i + 1);
        len--;
    }
}

int main(void) {
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    go(0);
    printf("%d\n", cnt);
    fwrite(out, 1, used, stdout);
    return 0;
}
