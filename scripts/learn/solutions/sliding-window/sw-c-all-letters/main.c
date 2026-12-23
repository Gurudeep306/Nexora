#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[1100000];
    if (scanf("%1099999s", s) != 1) return 0;
    int n = strlen(s), kinds = 0, cnt[26] = {0}, seen[26] = {0};
    for (int i = 0; i < n; i++) if (!seen[s[i] - 'a']++) kinds++;
    int have = 0, l = 0, best = n;
    for (int r = 0; r < n; r++) {
        if (cnt[s[r] - 'a']++ == 0) have++;
        while (have == kinds) {
            if (r - l + 1 < best) best = r - l + 1;
            if (--cnt[s[l++] - 'a'] == 0) have--;
        }
    }
    printf("%d\n", best);
    return 0;
}
