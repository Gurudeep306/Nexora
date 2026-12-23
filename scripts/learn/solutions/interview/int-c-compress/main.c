#include <stdio.h>

static char s[200005];

int main(void) {
    if (scanf("%200004s", s) != 1) return 0;
    for (int i = 0; s[i];) {
        int j = i;
        while (s[j] && s[j] == s[i]) j++;        /* s[i..j-1] is one run */
        putchar(s[i]);
        if (j - i > 1) printf("%d", j - i);
        i = j;
    }
    putchar('\n');
    return 0;
}
