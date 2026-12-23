#include <stdio.h>

int n;
char cur[20];

void go(int len) {
    if (len == n) { cur[len] = '\0'; puts(cur); return; }
    cur[len] = '0'; go(len + 1);
    if (len == 0 || cur[len - 1] == '0') { cur[len] = '1'; go(len + 1); }   /* a 1 may follow only a 0 */
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    go(0);
    return 0;
}
