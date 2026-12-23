#include <stdio.h>
#include <stdlib.h>

static char a[100005 + 8], b[100005 + 8];

int main(void) {
    if (scanf("%100005s %100005s", a, b) != 2) return 0;
    int cnt[26] = {0};
    for (int i = 0; a[i]; i++) cnt[a[i] - 'a']++;
    for (int i = 0; b[i]; i++) cnt[b[i] - 'a']--;
    long long total = 0;
    for (int k = 0; k < 26; k++) total += abs(cnt[k]);
    printf("%lld\n", total);
    return 0;
}
