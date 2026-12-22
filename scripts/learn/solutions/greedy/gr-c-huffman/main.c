#include <stdio.h>
#include <string.h>

static long long h[400005]; static int hn = 0;   /* min-heap */
static void push(long long x) {
    int i = hn++; h[i] = x;
    while (i > 0 && h[(i - 1) / 2] > h[i]) { long long t = h[i]; h[i] = h[(i - 1) / 2]; h[(i - 1) / 2] = t; i = (i - 1) / 2; }
}
static long long pop(void) {
    long long top = h[0]; h[0] = h[--hn]; int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < hn && h[l] < h[m]) m = l;
        if (r < hn && h[r] < h[m]) m = r;
        if (m == i) break;
        long long t = h[i]; h[i] = h[m]; h[m] = t; i = m;
    }
    return top;
}

static char s[200005];

int main(void) {
    long long cnt[26] = {0}, bits = 0;
    scanf("%200000s", s);
    int n = (int)strlen(s);
    for (int i = 0; i < n; i++) cnt[s[i] - 'a']++;
    for (int c = 0; c < 26; c++) if (cnt[c]) push(cnt[c]);
    if (hn == 1) { printf("%d\n", n); return 0; }   /* one letter: 1 bit each */
    while (hn > 1) {
        long long x = pop(), y = pop();         /* the two rarest groups */
        bits += x + y;
        push(x + y);
    }
    printf("%lld\n", bits);
    return 0;
}
