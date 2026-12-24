#include <stdio.h>
#include <string.h>

static long long h[200005];
static int size = 0;

static void push(long long x) {
    int i = size++;
    h[i] = x;
    while (i > 0 && h[(i - 1) / 2] > h[i]) {
        int p = (i - 1) / 2;
        long long t = h[i]; h[i] = h[p]; h[p] = t;
        i = p;
    }
}

static long long pop(void) {
    long long top = h[0];
    h[0] = h[--size];
    int i = 0;
    for (;;) {
        int c = 2 * i + 1;
        if (c >= size) break;
        if (c + 1 < size && h[c + 1] < h[c]) c++;   /* the smaller child */
        if (h[i] <= h[c]) break;
        long long t = h[i]; h[i] = h[c]; h[c] = t;
        i = c;
    }
    return top;
}

int main(void) {
    int q;
    char op[8];
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        scanf("%7s", op);
        if (strcmp(op, "push") == 0) {
            long long x;
            scanf("%lld", &x);
            push(x);
        } else if (strcmp(op, "pop") == 0) {
            if (size == 0) printf("EMPTY\n"); else printf("%lld\n", pop());
        } else if (strcmp(op, "top") == 0) {
            if (size == 0) printf("EMPTY\n"); else printf("%lld\n", h[0]);
        } else printf("%d\n", size);
    }
    return 0;
}
