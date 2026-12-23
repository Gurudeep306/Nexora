#include <stdio.h>

static char s[200005];

int main(void) {
    scanf("%200000s", s);
    int last[26] = {0}, used[26] = {0}, top = 0;
    char st[27];
    for (int i = 0; s[i]; i++) last[s[i] - 'a'] = i;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if (used[c - 'a']) continue;
        while (top > 0 && st[top - 1] > c && last[st[top - 1] - 'a'] > i) used[st[--top] - 'a'] = 0;
        st[top++] = c;
        used[c - 'a'] = 1;
    }
    st[top] = 0;
    puts(st);
    return 0;
}
