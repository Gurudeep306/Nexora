#include <stdio.h>
#include <string.h>

static char s[200005];

int main(void) {
    if (scanf("%200004s", s) != 1) return 0;
    int n = (int)strlen(s), cnt[26] = {0};
    for (int i = 0; i < n; i++) cnt[s[i] - 'a']++;
    for (int i = 0; i < n; i++) if (cnt[s[i] - 'a'] == 1) { printf("%d\n", i); return 0; }
    puts("-1");
    return 0;
}
