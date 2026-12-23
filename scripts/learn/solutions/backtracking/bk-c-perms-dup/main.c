#include <stdio.h>
#include <stdlib.h>

static int n, a[8], cur[8], used[8], len = 0, cnt = 0, pos = 0;
static char out[1 << 20];

static int cmp(const void* x, const void* y) { return *(const int*)x - *(const int*)y; }

static void go(void) {
    if (len == n) {
        for (int i = 0; i < n; i++) pos += sprintf(out + pos, i ? " %d" : "%d", cur[i]);
        out[pos++] = '\n'; cnt++; return;
    }
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        if (i > 0 && a[i] == a[i - 1] && !used[i - 1]) continue;   /* copies in order */
        used[i] = 1; cur[len++] = a[i];
        go();
        len--; used[i] = 0;
    }
}

int main(void) {
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    go();
    printf("%d\n", cnt);
    fwrite(out, 1, pos, stdout);
    return 0;
}
