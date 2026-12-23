#include <stdio.h>
#include <string.h>

static char s[200005];

int main(void) {
    int last[26] = {0}, in[26] = {0}, top = 0;
    char st[27];
    scanf("%200000s", s);
    int n = (int)strlen(s);
    for (int i = 0; i < n; i++) last[s[i] - 'a'] = i;
    for (int i = 0; i < n; i++) {
        char ch = s[i];
        if (in[ch - 'a']) continue;             /* already placed earlier */
        while (top && st[top - 1] > ch && last[st[top - 1] - 'a'] > i)
            in[st[--top] - 'a'] = 0;            /* it comes again later */
        st[top++] = ch; in[ch - 'a'] = 1;
    }
    st[top] = '\0';
    puts(st);
    return 0;
}
