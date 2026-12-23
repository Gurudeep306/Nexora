#include <stdio.h>
#include <string.h>

char s[20], cur[20];
int n;

void go(int start, int len) {
    for (int i = start; i < n; i++) {
        cur[len] = s[i];
        cur[len + 1] = '\0';
        puts(cur);                 /* print, then extend */
        go(i + 1, len + 1);
    }
}

int main(void) {
    if (scanf("%19s", s) != 1) return 0;
    n = strlen(s);
    go(0, 0);
    return 0;
}
