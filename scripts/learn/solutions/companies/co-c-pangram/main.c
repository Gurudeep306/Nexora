#include <stdio.h>
#include <ctype.h>

static char line[100010];

int main(void) {
    if (!fgets(line, sizeof line, stdin)) return 0;
    int seen[26] = {0};
    for (int i = 0; line[i]; i++)
        if (isalpha((unsigned char)line[i])) seen[tolower((unsigned char)line[i]) - 'a'] = 1;   /* case does not matter */
    int ok = 1;
    for (int k = 0; k < 26; k++) if (!seen[k]) ok = 0;
    printf("%s\n", ok ? "YES" : "NO");
    return 0;
}
