#include <stdio.h>

static char s[100005 + 8];

int main(void) {
    char c;
    if (scanf("%100005s %c", s, &c) != 2) return 0;
    int w = 0;
    for (int i = 0; s[i]; i++)
        if (s[i] != c) s[w++] = s[i];
    s[w] = '\0';
    puts(s);
    return 0;
}
