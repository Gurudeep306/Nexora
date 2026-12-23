#include <stdio.h>
#include <string.h>

static char s[100005 + 8];
static char out[3 * 100005 + 8];

int main(void) {
    if (!fgets(s, sizeof s, stdin)) s[0] = '\0';
    s[strcspn(s, "\r\n")] = '\0';
    int w = 0;
    for (int i = 0; s[i]; i++) {
        if (s[i] == ' ') { out[w++] = '%'; out[w++] = '2'; out[w++] = '0'; }
        else out[w++] = s[i];
    }
    out[w] = '\0';
    puts(out);
    return 0;
}
