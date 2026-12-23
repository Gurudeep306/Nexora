#include <stdio.h>
#include <stdlib.h>

static int n, c[16], cur[64], len = 0, cnt = 0, pos = 0;
static char out[1 << 20];

static int cmp(const void* x, const void* y) { return *(const int*)x - *(const int*)y; }

static void go(int start, int left) {
    if (left == 0) {
        for (int i = 0; i < len; i++) pos += sprintf(out + pos, i ? " %d" : "%d", cur[i]);
        out[pos++] = '\n'; cnt++; return;
    }
    for (int i = start; i < n; i++) {
        if (c[i] > left) break;                   /* sorted: all later ones too big */
        cur[len++] = c[i];
        go(i, left - c[i]);                       /* i again: reuse allowed */
        len--;
    }
}

int main(void) {
    int T;
    scanf("%d %d", &n, &T);
    for (int i = 0; i < n; i++) scanf("%d", &c[i]);
    qsort(c, n, sizeof(int), cmp);
    go(0, T);
    printf("%d\n", cnt);
    fwrite(out, 1, pos, stdout);
    return 0;
}
