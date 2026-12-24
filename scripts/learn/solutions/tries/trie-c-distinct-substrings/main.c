#include <stdio.h>
#include <string.h>

static int nxt[500505][26];                     /* node 0 is the root */
static char s[1005];

int main(void) {
    scanf("%1004s", s);
    int n = strlen(s), size = 1;
    for (int i = 0; i < n; i++) {               /* insert the suffix s[i ...] */
        int cur = 0;
        for (int j = i; j < n; j++) {
            int c = s[j] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;   /* a new substring */
            cur = nxt[cur][c];
        }
    }
    printf("%d\n", size - 1);
    return 0;
}
