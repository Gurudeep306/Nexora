#include <stdio.h>
#include <string.h>

int main(void) {
    int k;
    static char s[1100000];
    if (scanf("%d %1099999s", &k, s) != 2) return 0;
    int n = strlen(s), cnt[26] = {0}, distinct = 0, l = 0, best = -1;
    for (int r = 0; r < n; r++) {
        if (cnt[s[r] - 'a']++ == 0) distinct++;
        while (distinct > k) if (--cnt[s[l++] - 'a'] == 0) distinct--;
        if (distinct == k && r - l + 1 > best) best = r - l + 1;
    }
    printf("%d\n", best);
    return 0;
}
