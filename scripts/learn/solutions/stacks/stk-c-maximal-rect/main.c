#include <stdio.h>
#include <stdlib.h>

static int c;
static int *h, *st;

static long long largest(void) {
    int top = 0;
    long long best = 0;
    for (int i = 0; i <= c; i++) {
        int hh = i == c ? 0 : h[i];
        while (top > 0 && h[st[top - 1]] >= hh) {
            long long height = h[st[--top]];
            long long width = top == 0 ? i : i - st[top - 1] - 1;
            if (height * width > best) best = height * width;
        }
        st[top++] = i;
    }
    return best;
}

int main(void) {
    int r;
    scanf("%d %d", &r, &c);
    h = calloc(c + 1, sizeof(int));
    st = malloc(sizeof(int) * (c + 1));
    char *row = malloc(c + 2);
    long long best = 0;
    for (int i = 0; i < r; i++) {
        scanf("%s", row);
        for (int j = 0; j < c; j++) h[j] = row[j] == '1' ? h[j] + 1 : 0;
        long long v = largest();
        if (v > best) best = v;
    }
    printf("%lld\n", best);
    return 0;
}
