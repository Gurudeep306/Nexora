#include <stdio.h>
#include <string.h>

int main(void) {
    int k;
    static char s[1100000];
    if (scanf("%d %1099999s", &k, s) != 2) return 0;
    int n = strlen(s), cnt[26] = {0}, distinct = 0, good = 0;
    for (int r = 0; r < n; r++) {
        if (cnt[s[r] - 'a']++ == 0) distinct++;
        if (r >= k && --cnt[s[r - k] - 'a'] == 0) distinct--;
        if (r >= k - 1 && distinct == k) good++;
    }
    printf("%d\n", good);
    return 0;
}
