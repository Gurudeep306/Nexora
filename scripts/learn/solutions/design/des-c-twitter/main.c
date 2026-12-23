#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define U 501
typedef struct { int *time; long long *id; int n, cap; } Posts;
static Posts posts[U];
static char follows[U][U];

/* max-heap of (time, user, index) */
typedef struct { int time, user, idx; } Item;
static Item heap[U + 1]; static int hn;
static void hpush(Item x) {
    int i = hn++;
    heap[i] = x;
    while (i > 0 && heap[(i - 1) / 2].time < heap[i].time) {
        Item tmp = heap[i]; heap[i] = heap[(i - 1) / 2]; heap[(i - 1) / 2] = tmp; i = (i - 1) / 2;
    }
}
static Item hpop(void) {
    Item top = heap[0];
    heap[0] = heap[--hn];
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < hn && heap[l].time > heap[m].time) m = l;
        if (r < hn && heap[r].time > heap[m].time) m = r;
        if (m == i) break;
        Item tmp = heap[i]; heap[i] = heap[m]; heap[m] = tmp; i = m;
    }
    return top;
}
static void add_user(int v) {
    if (posts[v].n) { Item x = { posts[v].time[posts[v].n - 1], v, posts[v].n - 1 }; hpush(x); }
}

int main(void) {
    int q, clock = 0, printed = 0;
    scanf("%d", &q);
    char op[10];
    while (q--) {
        scanf("%9s", op);
        if (strcmp(op, "post") == 0) {
            int u; long long id; scanf("%d %lld", &u, &id);
            Posts *ps = &posts[u];
            if (ps->n == ps->cap) {
                ps->cap = ps->cap ? 2 * ps->cap : 4;
                ps->time = realloc(ps->time, sizeof(int) * ps->cap);
                ps->id = realloc(ps->id, sizeof(long long) * ps->cap);
            }
            ps->time[ps->n] = ++clock; ps->id[ps->n++] = id;
        } else if (strcmp(op, "follow") == 0) {
            int a, b; scanf("%d %d", &a, &b);
            if (a != b) follows[a][b] = 1;
        } else if (strcmp(op, "unfollow") == 0) {
            int a, b; scanf("%d %d", &a, &b);
            follows[a][b] = 0;
        } else {
            int u; scanf("%d", &u);
            printed = 1;
            hn = 0;
            add_user(u);
            for (int v = 1; v < U; v++) if (follows[u][v]) add_user(v);
            int got = 0;
            while (hn && got < 10) {
                Item x = hpop();
                if (got) putchar(' ');
                printf("%lld", posts[x.user].id[x.idx]);
                got++;
                if (x.idx > 0) { Item y = { posts[x.user].time[x.idx - 1], x.user, x.idx - 1 }; hpush(y); }
            }
            puts(got ? "" : "-");
        }
    }
    if (!printed) puts("NONE");
    return 0;
}
