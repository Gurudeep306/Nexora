#include <stdio.h>
#include <string.h>

static char s[100005 + 8];

int main(void) {
    if (scanf("%100005s", s) != 1) return 0;
    for (int i = 0, j = (int) strlen(s) - 1; i < j; i++, j--) {
        char t = s[i]; s[i] = s[j]; s[j] = t;
    }
    puts(s);
    return 0;
}
