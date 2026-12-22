#include <stdio.h>
#include <string.h>

static int n, cnt = 0, used = 0;
static char path[8];
static char out[1 << 16];

static void go(int len, int left) {
    if (len == n) {
        if (left == 0) { memcpy(out + used, path, n); used += n; out[used++] = '\n'; cnt++; }
        return;
    }
    for (int d = (len == 0 ? 1 : 0); d <= 9; d++) {
        if (d > left) break;                              /* overshoots */
        if (left - d > 9 * (n - len - 1)) continue;       /* the rest cannot catch up */
        path[len] = (char)('0' + d);
        go(len + 1, left - d);
    }
}

int main(void) {
    int S;
    scanf("%d %d", &n, &S);
    go(0, S);
    printf("%d\n", cnt);
    fwrite(out, 1, used, stdout);
    return 0;
}
