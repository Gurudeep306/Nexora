#include <stdio.h>
#include <string.h>

static int nxt[200005][26], top[200005][3], tn[200005];
static char word[10005][24];
static long long cnt[10005];

static int better(int a, int b) { return cnt[a] != cnt[b] ? cnt[a] > cnt[b] : strcmp(word[a], word[b]) < 0; }

int main(void) {
    int n, q, size = 1;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%23s %lld", word[i], &cnt[i]);
        int cur = 0;
        for (int k = 0; word[i][k]; k++) {
            int c = word[i][k] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;
            cur = nxt[cur][c];
            int *t = top[cur];                  /* insert i into this node's best three */
            if (tn[cur] == 3 && !better(i, t[2])) continue;
            int j = tn[cur] < 3 ? tn[cur]++ : 2;
            t[j] = i;
            for (; j > 0 && better(t[j], t[j - 1]); j--) { int x = t[j]; t[j] = t[j - 1]; t[j - 1] = x; }
        }
    }
    char p[32];
    scanf("%d", &q);
    while (q--) {
        scanf("%31s", p);
        int cur = 0;
        for (int k = 0; p[k]; k++) if (!(cur = nxt[cur][p[k] - 'a'])) break;
        if (!cur) { puts("-"); continue; }
        for (int k = 0; k < tn[cur]; k++) printf(k ? " %s" : "%s", word[top[cur][k]]);
        putchar('\n');
    }
    return 0;
}
