#include <stdio.h>

static int n, k, cur[16], len = 0, cnt = 0, pos = 0;
static char out[1 << 20];

static void go(int start) {
    if (len == k) {
        for (int i = 0; i < k; i++) pos += sprintf(out + pos, i ? " %d" : "%d", cur[i]);
        out[pos++] = '\n'; cnt++; return;
    }
    for (int x = start; x <= n - (k - len) + 1; x++) {   /* leave room for the rest */
        cur[len++] = x;
        go(x + 1);
        len--;
    }
}

int main(void) {
    scanf("%d %d", &n, &k);
    go(1);
    printf("%d\n", cnt);
    fwrite(out, 1, pos, stdout);
    return 0;
}
