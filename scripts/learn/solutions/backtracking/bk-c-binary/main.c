#include <stdio.h>

static int n;
static char path[16];

static void go(int len) {
    if (len == n) { path[len] = '\0'; puts(path); return; }
    for (char bit = '0'; bit <= '1'; bit++) {
        path[len] = bit;                       /* choose (overwritten next turn) */
        go(len + 1);                           /* explore */
    }
}

int main(void) {
    scanf("%d", &n);
    go(0);
    return 0;
}
