#include <stdio.h>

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
    for (int i = 0;;) {
        int c = 2 * i + 1;
        if (c >= size) break;
        if (c + 1 < size && h[c + 1] < h[c]) c++;
        if (h[i] <= h[c]) break;
        long long t = h[i]; h[i] = h[c]; h[c] = t;
        i = c;
    }
    return top;
}

int main(void) {
    int n, k, first = 1;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        push(x);
        if (size > k) {                            /* the window holds k + 1 values */
            printf(first ? "%lld" : " %lld", pop());
            first = 0;
        }
    }
    while (size) {
        printf(first ? "%lld" : " %lld", pop());
        first = 0;
    }
    printf("\n");
    return 0;
}
