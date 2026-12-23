#include <stdio.h>
#include <stdlib.h>

static char g[305][305];

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    for (int y = 0; y < r; y++) scanf("%304s", g[y]);
    /* cells of each letter, as linked lists: head[letter] -> next[cell] */
    int head[26], *next = malloc(sizeof(int) * r * c), st = 0;
    for (int i = 0; i < 26; i++) head[i] = -1;
    for (int y = 0; y < r; y++)
        for (int x = 0; x < c; x++) {
            char ch = g[y][x];
            if (ch == 'S') st = y * c + x;
            if (ch >= 'a' && ch <= 'z') { next[y * c + x] = head[ch - 'a']; head[ch - 'a'] = y * c + x; }
        }
    int *d = malloc(sizeof(int) * r * c), *q = malloc(sizeof(int) * r * c);
    for (int i = 0; i < r * c; i++) d[i] = -1;
    d[st] = 0;
    int qh = 0, qt = 0;
    q[qt++] = st;
    int dy[] = {1, -1, 0, 0}, dx[] = {0, 0, 1, -1};
    while (qh < qt) {
        int cur = q[qh++], y = cur / c, x = cur % c;
        if (g[y][x] == 'E') { printf("%d\n", d[cur]); return 0; }
        for (int k = 0; k < 4; k++) {
            int ny = y + dy[k], nx = x + dx[k];
            if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
            int to = ny * c + nx;
            if (g[ny][nx] != '#' && d[to] < 0) { d[to] = d[cur] + 1; q[qt++] = to; }
        }
        char ch = g[y][x];
        if (ch >= 'a' && ch <= 'z') {
            for (int to = head[ch - 'a']; to >= 0; to = next[to])
                if (d[to] < 0) { d[to] = d[cur] + 1; q[qt++] = to; }
            head[ch - 'a'] = -1; /* this letter's jumps are used up */
        }
    }
    printf("-1\n");
    return 0;
}
