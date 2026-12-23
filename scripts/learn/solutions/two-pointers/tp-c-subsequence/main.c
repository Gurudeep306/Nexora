#include <stdio.h>
#include <string.h>

static char s[200010], t[200010];

int main(void) {
    if (scanf("%200005s %200005s", s, t) != 2) return 0;
    size_t i = 0, n = strlen(s);
    for (size_t j = 0; t[j]; j++)
        if (i < n && s[i] == t[j]) i++;
    puts(i == n ? "YES" : "NO");
    return 0;
}
