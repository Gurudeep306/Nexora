#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[1100000];
    if (scanf("%1099999s", s) != 1) return 0;
    int n = strlen(s), last[26], l = 0, best = 0;
    for (int i = 0; i < 26; i++) last[i] = -1;
    for (int r = 0; r < n; r++) {
        int c = s[r] - 'a';
        if (last[c] >= l) l = last[c] + 1;
        last[c] = r;
        if (r - l + 1 > best) best = r - l + 1;
    }
    printf("%d\n", best);
    return 0;
}
