#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[1100000];
    if (scanf("%1099999s", s) != 1) return 0;
    int n = strlen(s), cnt[3] = {0, 0, 0}, l = 0;
    long long count = 0;
    for (int r = 0; r < n; r++) {
        cnt[s[r] - 'a']++;
        while (cnt[0] && cnt[1] && cnt[2]) cnt[s[l++] - 'a']--;
        count += l;
    }
    printf("%lld\n", count);
    return 0;
}
