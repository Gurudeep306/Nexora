#include <stdio.h>
#include <string.h>

char s[2005];
int n;

void go(int i) {
    if (i >= n) return;
    if (s[i] == 'p' && i + 1 < n && s[i + 1] == 'i') { fputs("3.14", stdout); go(i + 2); }
    else { putchar(s[i]); go(i + 1); }
}

int main(void) {
    if (scanf("%2004s", s) != 1) return 0;
    n = strlen(s);
    go(0);
    putchar('\n');
    return 0;
}
