#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* each list keeps its items: kind 0 = number, kind 1 = sub-list id */
typedef struct { int n, cap; long long *v; char *kind; } List;
static List *lists; static int nl = 0, lcap = 0;

static int new_list(void) {
    if (nl == lcap) { lcap = lcap ? 2 * lcap : 64; lists = realloc(lists, sizeof(List) * lcap); }
    lists[nl].n = lists[nl].cap = 0; lists[nl].v = NULL; lists[nl].kind = NULL;
    return nl++;
}
static void push_item(int l, long long v, char kind) {
    List *L = &lists[l];
    if (L->n == L->cap) {
        L->cap = L->cap ? 2 * L->cap : 4;
        L->v = realloc(L->v, sizeof(long long) * L->cap);
        L->kind = realloc(L->kind, L->cap);
    }
    L->v[L->n] = v; L->kind[L->n++] = kind;
}

static char s[200005];

int main(void) {
    if (!fgets(s, sizeof s, stdin)) return 0;
    int *open = malloc(sizeof(int) * 200005), top = 0;
    char num[24]; int nn = 0;
    for (char *c = s; *c; c++) {
        if (*c == '[') {
            int id = new_list();
            if (top) push_item(open[top - 1], id, 1);
            open[top++] = id;
        } else if (*c == ',' || *c == ']') {
            if (nn) { num[nn] = 0; push_item(open[top - 1], atoll(num), 0); nn = 0; }
            if (*c == ']') top--;
        } else if (*c != ' ' && *c != '\n' && *c != '\r') num[nn++] = *c;
    }
    /* the iterator: a stack of (list, index) */
    int *sl = malloc(sizeof(int) * 200005), *si = malloc(sizeof(int) * 200005), sp = 0, any = 0;
    sl[0] = 0; si[0] = 0; sp = 1;
    while (sp) {
        int l = sl[sp - 1], i = si[sp - 1];
        if (i == lists[l].n) { sp--; continue; }
        si[sp - 1]++;
        if (lists[l].kind[i]) { sl[sp] = (int)lists[l].v[i]; si[sp] = 0; sp++; }   /* go down */
        else { if (any) putchar(' '); printf("%lld", lists[l].v[i]); any = 1; }
    }
    puts(any ? "" : "EMPTY");
    return 0;
}
