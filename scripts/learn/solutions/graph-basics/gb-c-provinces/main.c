#include <stdio.h>

static char rows[400][402];
static char seen[400];
static int st[400];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%401s", rows[i]);
    int count = 0;
    for (int s = 0; s < n; s++) {
        if (seen[s]) continue;
        count++;
        int top = 0;
        seen[s] = 1;
        st[top++] = s;
        while (top > 0) {
            int u = st[--top];
            for (int v = 0; v < n; v++) /* neighbours of u = the 1s in row u */
                if (rows[u][v] == '1' && !seen[v]) { seen[v] = 1; st[top++] = v; }
        }
    }
    printf("%d\n", count);
    return 0;
}
