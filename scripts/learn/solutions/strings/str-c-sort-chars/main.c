#include <stdio.h>

static char s[100005 + 8];

int main(void) {
    if (scanf("%100005s", s) != 1) return 0;
    int cnt[26] = {0}, w = 0;
    for (int i = 0; s[i]; i++) cnt[s[i] - 'a']++;
    for (int k = 0; k < 26; k++)
        for (int t = 0; t < cnt[k]; t++) s[w++] = (char) ('a' + k);
    s[w] = '\0';
    puts(s);
    return 0;
}
