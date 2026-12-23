#include <stdio.h>
#include <string.h>
#include <limits.h>

static int cnt[26], first[26];

int main(void) {
    static char s[200005];
    if (scanf("%200004s", s) != 1) return 0;
    int n = strlen(s);
    for (int c = 0; c < 26; c++) first[c] = INT_MAX;
    for (int i = 0; i < n; i++) {
        int c = s[i] - 'a';
        cnt[c]++;
        if (first[c] == INT_MAX) first[c] = i;
    }
    int letters[26], m = 0;
    for (int c = 0; c < 26; c++) if (cnt[c]) letters[m++] = c;
    for (int i = 1; i < m; i++) {                      /* insertion sort on at most 26 letters */
        int key = letters[i], j = i - 1;
        while (j >= 0 && (cnt[letters[j]] < cnt[key] || (cnt[letters[j]] == cnt[key] && first[letters[j]] > first[key]))) {
            letters[j + 1] = letters[j];
            j--;
        }
        letters[j + 1] = key;
    }
    for (int k = 0; k < m; k++)
        for (int t = 0; t < cnt[letters[k]]; t++) putchar('a' + letters[k]);
    putchar('\n');
    return 0;
}
