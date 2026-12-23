#include <stdio.h>
#include <string.h>
#include <ctype.h>

static char s[200005];

int main(void) {
    if (!fgets(s, sizeof s, stdin)) s[0] = 0;
    int i = 0, j = (int)strlen(s) - 1;
    while (i < j) {
        if (!isalnum((unsigned char)s[i])) { i++; continue; }     /* skip what does not count */
        if (!isalnum((unsigned char)s[j])) { j--; continue; }
        if (tolower((unsigned char)s[i]) != tolower((unsigned char)s[j])) { puts("NO"); return 0; }
        i++; j--;
    }
    puts("YES");
    return 0;
}
