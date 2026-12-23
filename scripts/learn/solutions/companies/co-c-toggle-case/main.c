#include <stdio.h>
#include <ctype.h>
#include <string.h>

static char line[100010];

int main(void) {
    if (!fgets(line, sizeof line, stdin)) return 0;
    line[strcspn(line, "\r\n")] = 0;
    for (int i = 0; line[i]; i++) {
        unsigned char ch = line[i];
        if (isupper(ch)) line[i] = tolower(ch);
        else if (islower(ch)) line[i] = toupper(ch);     /* others unchanged */
    }
    printf("%s\n", line);
    return 0;
}
