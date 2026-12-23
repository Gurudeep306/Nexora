#include <stdio.h>
#include <stdlib.h>

static int n, a[32], cur[32], len = 0, cnt = 0, pos = 0;
static char out[1 << 20];

static int cmp(const void* x, const void* y) { return *(const int*)x - *(const int*)y; }

static void go(int start, int left) {
    if (left == 0) {
        for (int i = 0; i < len; i++) pos += sprintf(out + pos, i ? " %d" : "%d", cur[i]);
        out[pos++] = '\n'; cnt++; return;
    }
    for (int i = start; i < n; i++) {
        if (a[i] > left) break;                       /* sorted: the rest are bigger */
        if (i > start && a[i] == a[i - 1]) continue;  /* same value at this level */
        cur[len++] = a[i];
        go(i + 1, left - a[i]);                       /* each position once */
        len--;
    }
}

int main(void) {
    int T;
    scanf("%d %d", &n, &T);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    go(0, T);
    printf("%d\n", cnt);
    fwrite(out, 1, pos, stdout);
    return 0;
}
