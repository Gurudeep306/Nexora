#include <stdio.h>

int mv[15], qs[100005];
char win[100005];

int main(void) {
    int m, q, N = 0;
    scanf("%d", &m);
    for (int i = 0; i < m; i++) scanf("%d", &mv[i]);
    scanf("%d", &q);
    for (int i = 0; i < q; i++) { scanf("%d", &qs[i]); if (qs[i] > N) N = qs[i]; }
    for (int x = 1; x <= N; x++)                      /* win[0] = 0: no move */
        for (int i = 0; i < m; i++)
            if (mv[i] <= x && !win[x - mv[i]]) { win[x] = 1; break; }   /* leave a loss */
    for (int i = 0; i < q; i++) puts(win[qs[i]] ? "First" : "Second");
    return 0;
}
