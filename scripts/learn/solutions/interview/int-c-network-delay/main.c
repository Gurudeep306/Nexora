#include <stdio.h>
#include <stdlib.h>

typedef struct { long long d; int u; } Node;
static Node *heap;
static int hs = 0;

static void push(long long d, int u) {
    int i = hs++;
    heap[i].d = d; heap[i].u = u;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (heap[p].d <= heap[i].d) break;
        Node t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p;
    }
}
static Node pop(void) {
    Node top = heap[0];
    heap[0] = heap[--hs];
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, b = i;
        if (l < hs && heap[l].d < heap[b].d) b = l;
        if (r < hs && heap[r].d < heap[b].d) b = r;
        if (b == i) break;
        Node t = heap[b]; heap[b] = heap[i]; heap[i] = t; i = b;
    }
    return top;
}

int main(void) {
    int n, m, s;
    if (scanf("%d %d %d", &n, &m, &s) != 3) return 0;
    int *head = malloc(sizeof(int) * (n + 1)), *next = malloc(sizeof(int) * (m + 1)), *to = malloc(sizeof(int) * (m + 1));
    long long *wt = malloc(sizeof(long long) * (m + 1)), *dist = malloc(sizeof(long long) * (n + 1));
    for (int v = 0; v <= n; v++) { head[v] = -1; dist[v] = -1; }
    for (int i = 0; i < m; i++) {
        int a; scanf("%d %d %lld", &a, &to[i], &wt[i]);
        next[i] = head[a]; head[a] = i;
    }
    heap = malloc(sizeof(Node) * (m + 2));
    push(0, s);
    while (hs > 0) {
        Node t = pop();
        if (dist[t.u] >= 0) continue;               /* already settled more cheaply */
        dist[t.u] = t.d;                            /* closest unsettled: final */
        for (int e = head[t.u]; e >= 0; e = next[e])
            if (dist[to[e]] < 0) push(t.d + wt[e], to[e]);
    }
    long long ans = 0;
    for (int v = 1; v <= n; v++) {
        if (dist[v] < 0) { ans = -1; break; }      /* never receives it */
        if (dist[v] > ans) ans = dist[v];
    }
    printf("%lld\n", ans);
    free(head); free(next); free(to); free(wt); free(dist); free(heap);
    return 0;
}
