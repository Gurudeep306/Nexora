#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char words[5000][12];
static int n, L;

static int cmpw(const void *a, const void *b) { return strcmp((const char *)a, (const char *)b); }

static int find(const char *w) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2, c = strcmp(words[mid], w);
        if (c == 0) return mid;
        if (c < 0) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}

int main(void) {
    char begin[12], end[12];
    if (scanf("%11s %11s %d", begin, end, &n) != 3) return 0;
    for (int i = 0; i < n; i++) scanf("%11s", words[i]);
    L = (int)strlen(begin);
    qsort(words, n, sizeof(words[0]), cmpw);
    int target = find(end);
    if (target < 0) { printf("0\n"); return 0; }
    /* nodes: dictionary indices 0..n-1, plus n for begin when it is not in the dictionary */
    int *dist = malloc(sizeof(int) * (n + 1));
    for (int i = 0; i <= n; i++) dist[i] = 0;
    int *q = malloc(sizeof(int) * (n + 1));
    int head = 0, tail = 0;
    int s = find(begin);
    if (s < 0) s = n;
    dist[s] = 1; /* counted in words, so the start is 1 */
    q[tail++] = s;
    char w[12];
    while (head < tail) {
        int u = q[head++];
        if (u == target) { printf("%d\n", dist[u]); return 0; }
        strcpy(w, u == n ? begin : words[u]);
        for (int i = 0; i < L; i++) {
            char orig = w[i];
            for (char ch = 'a'; ch <= 'z'; ch++) {
                if (ch == orig) continue;
                w[i] = ch; /* every one-letter change, then one lookup */
                int v = find(w);
                if (v >= 0 && dist[v] == 0) { dist[v] = dist[u] + 1; q[tail++] = v; }
            }
            w[i] = orig;
        }
    }
    printf("0\n");
    return 0;
}
