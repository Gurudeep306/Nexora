#include <stdio.h>
#include <string.h>

static int n, cnt = 0, used = 0;
static char path[20];
static char out[1 << 20];

static void go(int len) {
    if (len == n) {
        memcpy(out + used, path, n); used += n; out[used++] = '\n'; cnt++;
        return;
    }
    path[len] = '0'; go(len + 1);
    if (len == 0 || path[len - 1] == '0') {     /* a 1 may not follow a 1 */
        path[len] = '1'; go(len + 1);
    }
}

int main(void) {
    scanf("%d", &n);
    go(0);
    printf("%d\n", cnt);
    fwrite(out, 1, used, stdout);
    return 0;
}
