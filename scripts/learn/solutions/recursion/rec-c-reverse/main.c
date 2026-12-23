#include <stdio.h>
#include <string.h>

char s[2005];

void rev(int i, int j) {
    if (i >= j) return;                 /* 0 or 1 letters left */
    char t = s[i]; s[i] = s[j]; s[j] = t;
    rev(i + 1, j - 1);                  /* the middle */
}

int main(void) {
    if (scanf("%2004s", s) != 1) return 0;
    rev(0, (int)strlen(s) - 1);
    puts(s);
    return 0;
}
