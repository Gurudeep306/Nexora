#include <stdio.h>

static int nxt[200005][26], kids[200005];
static char isEnd[200005], w[256], ans[256];

int main(void) {
    int n, size = 1, len = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%255s", w);
        int cur = 0;
        for (int k = 0; w[k]; k++) {
            int c = w[k] - 'a';
            if (!nxt[cur][c]) { nxt[cur][c] = size++; kids[cur]++; }
            cur = nxt[cur][c];
        }
        isEnd[cur] = 1;
    }
    int cur = 0;
    while (kids[cur] == 1 && !isEnd[cur]) {     /* nothing branches and no word stops here */
        int c = 0;
        while (!nxt[cur][c]) c++;
        ans[len++] = 'a' + c;
        cur = nxt[cur][c];
    }
    ans[len] = 0;
    puts(len ? ans : "-");
    return 0;
}
