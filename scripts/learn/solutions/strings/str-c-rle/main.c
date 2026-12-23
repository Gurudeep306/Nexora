#include <stdio.h>

static char s[100005 + 8];

int main(void) {
    if (scanf("%100005s", s) != 1) return 0;
    int i = 0;
    while (s[i]) {
        int j = i;
        while (s[j] && s[j] == s[i]) j++;
        printf("%c%d", s[i], j - i);
        i = j;
    }
    putchar('\n');
    return 0;
}
