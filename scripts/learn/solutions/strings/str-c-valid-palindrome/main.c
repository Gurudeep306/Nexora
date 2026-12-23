#include <ctype.h>
#include <stdio.h>
#include <string.h>

static char s[100005 + 8];

int main(void) {
    if (!fgets(s, sizeof s, stdin)) s[0] = '\0';
    s[strcspn(s, "\r\n")] = '\0';
    int i = 0, j = (int) strlen(s) - 1, ok = 1;
    while (i < j) {
        while (i < j && !isalnum((unsigned char) s[i])) i++;
        while (i < j && !isalnum((unsigned char) s[j])) j--;
        if (tolower((unsigned char) s[i]) != tolower((unsigned char) s[j])) { ok = 0; break; }
        i++;
        j--;
    }
    puts(ok ? "YES" : "NO");
    return 0;
}
