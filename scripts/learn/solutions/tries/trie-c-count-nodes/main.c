#include <stdio.h>

static int nxt[200005][26];                     /* node 0 is the root; 0 means "no child" */
static char w[64];

int main(void) {
    int n, size = 1;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%63s", w);
        int cur = 0;
        for (int k = 0; w[k]; k++) {
            int c = w[k] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;   /* a new prefix */
            cur = nxt[cur][c];
        }
    }
    printf("%d\n", size - 1);
    return 0;
}
