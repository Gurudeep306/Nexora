#include <stdio.h>
#include <string.h>

static char s[100005 + 8];

int main(void) {
    if (!fgets(s, sizeof s, stdin)) s[0] = '\0';
    s[strcspn(s, "\r\n")] = '\0';
    for (int i = 0; s[i]; i++) {
        if (s[i] >= 'a' && s[i] <= 'z') s[i] = s[i] - 'a' + 'A';
        else if (s[i] >= 'A' && s[i] <= 'Z') s[i] = s[i] - 'A' + 'a';
    }
    puts(s);
    return 0;
}
