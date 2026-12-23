#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[1100000], t[1100000];
    if (scanf("%1099999s %1099999s", s, t) != 2) return 0;
    int need[128] = {0}, missing = strlen(t);
    for (int i = 0; t[i]; i++) need[(int)t[i]]++;
    int n = strlen(s), l = 0, bl = 0, best = n + 1;
    for (int r = 0; r < n; r++) {
        if (need[(int)s[r]]-- > 0) missing--;
        while (missing == 0) {
            if (r - l + 1 < best) { best = r - l + 1; bl = l; }
            if (++need[(int)s[l++]] > 0) missing++;
        }
    }
    if (best > n) printf("NONE\n");
    else printf("%.*s\n", best, s + bl);
    return 0;
}
