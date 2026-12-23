#include <stdio.h>
#include <string.h>

static char s[100005 + 8];
static int start[100005], len[100005];

int main(void) {
    if (!fgets(s, sizeof s, stdin)) s[0] = '\0';
    s[strcspn(s, "\r\n")] = '\0';
    int k = 0;
    for (int i = 0; s[i];) {
        if (s[i] == ' ') { i++; continue; }
        int j = i;
        while (s[j] && s[j] != ' ') j++;
        start[k] = i;
        len[k++] = j - i;
        i = j;
    }
    for (int w = k - 1; w >= 0; w--) printf("%.*s%c", len[w], s + start[w], w ? ' ' : '\n');
    return 0;
}
