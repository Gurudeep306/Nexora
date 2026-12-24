#include <stdio.h>
#include <string.h>

static int nxt[200005][26], pass[200005], start[100005];
static char buf[400005];

int main(void) {
    int n, size = 1, used = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        start[i] = used;
        scanf("%63s", buf + used);
        int cur = 0, len = strlen(buf + used);
        for (int k = 0; k < len; k++) {
            int c = buf[used + k] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;
            cur = nxt[cur][c];
            pass[cur]++;
        }
        used += len + 1;
    }
    for (int i = 0; i < n; i++) {
        char *s = buf + start[i];
        int cur = 0, k = 0;
        while (s[k]) {
            cur = nxt[cur][s[k++] - 'a'];
            if (pass[cur] == 1) break;          /* only this word goes through here */
        }
        printf("%.*s\n", k, s);
    }
    return 0;
}
