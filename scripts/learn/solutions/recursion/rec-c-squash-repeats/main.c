#include <stdio.h>
#include <string.h>

char s[2005];
int n;

void go(int i) {
    if (i == n) return;
    if (i == 0 || s[i] != s[i - 1]) putchar(s[i]);   /* first letter of its run */
    go(i + 1);
}

int main(void) {
    if (scanf("%2004s", s) != 1) return 0;
    n = strlen(s);
    go(0);
    putchar('\n');
    return 0;
}
