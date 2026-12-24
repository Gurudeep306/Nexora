#include <stdio.h>
#include <string.h>

static int nxt[200005][26];
static long long pass[200005];
static char buf[400005];
static int start[100005];

int main(void) {
    int n, size = 1, used = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        start[i] = used;
        scanf("%200s", buf + used);
        int len = strlen(buf + used), cur = 0;
        for (int k = 0; k < len; k++) {
            int c = buf[used + k] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;
            cur = nxt[cur][c];
            pass[cur]++;
        }
        used += len + 1;
    }
    for (int i = 0; i < n; i++) {               /* the path's counts are its prefixes' scores */
        long long total = 0;
        int cur = 0;
        for (char *p = buf + start[i]; *p; p++) {
            cur = nxt[cur][*p - 'a'];
            total += pass[cur];
        }
        printf("%lld\n", total);
    }
    return 0;
}
