#include <stdio.h>
#include <string.h>
#define MOD 1000000007LL

static int nxt[20005][26];
static char isEnd[20005], s[10005];
static long long w[10005];

int main(void) {
    int m, size = 1;
    char word[32];
    scanf("%10004s %d", s, &m);
    for (int k = 0; k < m; k++) {
        scanf("%31s", word);
        int cur = 0;
        for (int t = 0; word[t]; t++) {
            int c = word[t] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;
            cur = nxt[cur][c];
        }
        isEnd[cur] = 1;
    }
    int n = strlen(s);
    w[0] = 1;                                   /* ways to split the first i letters */
    for (int i = 0; i < n; i++) {
        if (!w[i]) continue;
        int cur = 0;
        for (int j = i; j < n; j++) {           /* one walk finds every word starting at i */
            cur = nxt[cur][s[j] - 'a'];
            if (!cur) break;
            if (isEnd[cur]) w[j + 1] = (w[j + 1] + w[i]) % MOD;
        }
    }
    printf("%lld\n", w[n]);
    return 0;
}
