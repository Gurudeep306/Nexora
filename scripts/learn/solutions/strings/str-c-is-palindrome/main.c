#include <stdio.h>
#include <string.h>

static char s[100005 + 8];

int main(void) {
    if (scanf("%100005s", s) != 1) return 0;
    int ok = 1;
    for (int i = 0, j = (int) strlen(s) - 1; i < j; i++, j--)
        if (s[i] != s[j]) { ok = 0; break; }
    puts(ok ? "YES" : "NO");
    return 0;
}
