#include <stdio.h>

static char s[200005];

int main(void) {
    int k;
    if (scanf("%200004s %d", s, &k) != 2) return 0;
    int cnt[26] = {0}, distinct = 0, left = 0, best = 0;
    for (int right = 0; s[right]; right++) {
        if (cnt[s[right] - 'a']++ == 0) distinct++;          /* a new letter enters */
        while (distinct > k)                                 /* too many: shrink from the left */
            if (--cnt[s[left++] - 'a'] == 0) distinct--;
        if (right - left + 1 > best) best = right - left + 1;
    }
    printf("%d\n", best);
    return 0;
}
