#include <stdio.h>
#include <string.h>

char s[10], cur[10];
int n, used[10];

void go(int len) {
    if (len == n) { cur[len] = '\0'; puts(cur); return; }
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        used[i] = 1; cur[len] = s[i];
        go(len + 1);
        used[i] = 0;               /* undo the choice */
    }
}

int main(void) {
    if (scanf("%9s", s) != 1) return 0;
    n = strlen(s);
    go(0);
    return 0;
}
