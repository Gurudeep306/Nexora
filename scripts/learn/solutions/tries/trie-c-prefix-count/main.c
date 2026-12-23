#include <stdio.h>

static int nxt[200005][26], pass[200005];
static char w[64];

int main(void) {
    int n, q, size = 1;
    scanf("%d %d", &n, &q);
    for (int i = 0; i < n; i++) {
        scanf("%63s", w);
        int cur = 0;
        for (int k = 0; w[k]; k++) {
            int c = w[k] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;
            cur = nxt[cur][c];
            pass[cur]++;                        /* one more word goes through here */
        }
    }
    for (int i = 0; i < q; i++) {
        scanf("%63s", w);
        int cur = 0;
        for (int k = 0; w[k]; k++) {
            cur = nxt[cur][w[k] - 'a'];
            if (!cur) break;                    /* no word has this prefix */
        }
        printf("%d\n", cur ? pass[cur] : 0);
    }
    return 0;
}
