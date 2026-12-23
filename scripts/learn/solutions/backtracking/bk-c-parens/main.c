#include <stdio.h>
#include <string.h>

static int n, len = 0, cnt = 0, pos = 0;
static char path[24];
static char out[1 << 17];

static void go(int open, int close) {
    if (len == 2 * n) { memcpy(out + pos, path, len); pos += len; out[pos++] = '\n'; cnt++; return; }
    if (open < n) { path[len++] = '('; go(open + 1, close); len--; }
    if (close < open) { path[len++] = ')'; go(open, close + 1); len--; }   /* something to close */
}

int main(void) {
    scanf("%d", &n);
    go(0, 0);
    printf("%d\n", cnt);
    fwrite(out, 1, pos, stdout);
    return 0;
}
