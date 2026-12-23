#include <stdio.h>
#include <string.h>

static char s[100005 + 8];

int main(void) {
    if (scanf("%100005s", s) != 1) return 0;
    int changes = 0;
    for (int i = 0, j = (int) strlen(s) - 1; i < j; i++, j--)
        if (s[i] != s[j]) changes++;
    printf("%d\n", changes);
    return 0;
}
