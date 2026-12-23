#include <stdio.h>

static char s[100005 + 8];

int main(void) {
    if (scanf("%100005s", s) != 1) return 0;
    int cnt[26] = {0}, ans = -1;
    for (int i = 0; s[i]; i++) cnt[s[i] - 'a']++;
    for (int i = 0; s[i]; i++)
        if (cnt[s[i] - 'a'] == 1) { ans = i; break; }
    printf("%d\n", ans);
    return 0;
}
