#include <stdio.h>

static int k, cur[10], len = 0, cnt = 0, pos = 0;
static char out[1 << 14];

static void go(int start, int left) {
    if (len == k) {
        if (left == 0) {
            for (int i = 0; i < k; i++) pos += sprintf(out + pos, i ? " %d" : "%d", cur[i]);
            out[pos++] = '\n'; cnt++;
        }
        return;
    }
    for (int d = start; d <= 9; d++) {
        if (d > left) break;                      /* digits only grow */
        cur[len++] = d;
        go(d + 1, left - d);
        len--;
    }
}

int main(void) {
    int T;
    scanf("%d %d", &k, &T);
    go(1, T);
    printf("%d\n", cnt);
    fwrite(out, 1, pos, stdout);
    return 0;
}
