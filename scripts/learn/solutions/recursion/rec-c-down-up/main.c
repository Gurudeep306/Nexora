#include <stdio.h>

int out[2005], cnt = 0;

void go(int n) {
    if (n == 0) return;
    out[cnt++] = n;        /* on the way down */
    go(n - 1);
    out[cnt++] = n;        /* on the way back up */
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    go(n);
    for (int i = 0; i < cnt; i++) printf("%d%c", out[i], i + 1 < cnt ? ' ' : '\n');
    return 0;
}
