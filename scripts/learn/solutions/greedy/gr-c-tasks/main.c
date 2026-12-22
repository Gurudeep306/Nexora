#include <stdio.h>
#include <string.h>

static char s[200005];

int main(void) {
    long long c, cnt[26] = {0}, m = 0, k = 0;
    scanf("%200000s %lld", s, &c);
    long long n = (long long)strlen(s);
    for (long long i = 0; i < n; i++) cnt[s[i] - 'A']++;
    for (int i = 0; i < 26; i++) if (cnt[i] > m) m = cnt[i];
    for (int i = 0; i < 26; i++) if (cnt[i] == m) k++;
    long long frames = (m - 1) * (c + 1) + k;   /* shape set by the top letter */
    printf("%lld\n", n > frames ? n : frames);
    return 0;
}
