#include <stdio.h>

static char s[200005];

int main(void) {
    if (scanf("%200004s", s) != 1) return 0;
    int cnt[26] = {0};
    for (int i = 0; s[i]; i++) cnt[s[i] - 'a']++;                          /* pass 1: count */
    for (int i = 0; s[i]; i++)
        if (cnt[s[i] - 'a'] == 1) { printf("%d\n", i); return 0; }         /* pass 2: first count of 1 */
    printf("-1\n");
    return 0;
}
