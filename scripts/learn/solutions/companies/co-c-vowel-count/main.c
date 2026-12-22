#include <stdio.h>
#include <ctype.h>
#include <string.h>

static char line[100010];

int main(void) {
    if (!fgets(line, sizeof line, stdin)) return 0;
    int v = 0, c = 0;
    for (int i = 0; line[i]; i++) {
        if (!isalpha((unsigned char)line[i])) continue;           /* digits, spaces, punctuation: neither */
        if (strchr("aeiou", tolower((unsigned char)line[i]))) v++; else c++;
    }
    printf("%d %d\n", v, c);
    return 0;
}
