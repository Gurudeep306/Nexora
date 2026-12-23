#include <stdio.h>
#include <string.h>

int main(void) {
    int k;
    static char s[1100000];
    if (scanf("%d %1099999s", &k, s) != 2) return 0;
    int n = strlen(s), cnt[26] = {0}, l = 0, best = 0;
    for (int r = 0; r < n; r++) {
        cnt[s[r] - 'A']++;
        for (;;) {
            int m = 0;
            for (int i = 0; i < 26; i++) if (cnt[i] > m) m = cnt[i];
            if (r - l + 1 - m <= k) break;
            cnt[s[l++] - 'A']--;
        }
        if (r - l + 1 > best) best = r - l + 1;
    }
    printf("%d\n", best);
    return 0;
}
