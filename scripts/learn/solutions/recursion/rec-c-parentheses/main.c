#include <stdio.h>

int n;
char cur[24];

void go(int len, int open, int close) {
    if (len == 2 * n) { cur[len] = '\0'; puts(cur); return; }
    if (open < n) { cur[len] = '('; go(len + 1, open + 1, close); }
    if (close < open) { cur[len] = ')'; go(len + 1, open, close + 1); }
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    go(0, 0, 0);
    return 0;
}
