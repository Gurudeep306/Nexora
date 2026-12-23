#include <stdio.h>
#include <string.h>

char s[2005];

int pal(int i, int j) {
    if (i >= j) return 1;               /* 0 or 1 letters */
    if (s[i] != s[j]) return 0;         /* the ends differ */
    return pal(i + 1, j - 1);           /* the middle decides */
}

int main(void) {
    if (scanf("%2004s", s) != 1) return 0;
    puts(pal(0, (int)strlen(s) - 1) ? "YES" : "NO");
    return 0;
}
