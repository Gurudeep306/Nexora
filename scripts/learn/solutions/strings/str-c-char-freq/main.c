#include <stdio.h>

static char s[100005 + 8];

int main(void) {
    if (scanf("%100005s", s) != 1) return 0;
    int cnt[26] = {0};
    for (int i = 0; s[i]; i++) cnt[s[i] - 'a']++;
    for (int k = 0; k < 26; k++)
        if (cnt[k]) printf("%c %d\n", 'a' + k, cnt[k]);
    return 0;
}
