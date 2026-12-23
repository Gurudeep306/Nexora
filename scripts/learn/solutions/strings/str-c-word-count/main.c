#include <stdio.h>
#include <string.h>

static char s[100005 + 8];

int main(void) {
    if (!fgets(s, sizeof s, stdin)) s[0] = '\0';
    s[strcspn(s, "\r\n")] = '\0';
    int words = 0, inWord = 0;
    for (int i = 0; s[i]; i++) {
        if (s[i] == ' ') inWord = 0;
        else if (!inWord) { words++; inWord = 1; }
    }
    printf("%d\n", words);
    return 0;
}
