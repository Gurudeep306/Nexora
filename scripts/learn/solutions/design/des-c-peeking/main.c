#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* the inner iterator: only next and has_next */
static long long *arr; static int len_, pos_ = 0;
static int it_has_next(void) { return pos_ < len_; }
static long long it_next(void) { return arr[pos_++]; }

static int has; static long long cached;
static void fill(void) { has = it_has_next(); if (has) cached = it_next(); }   /* one value ahead */

int main(void) {
    int q;
    scanf("%d", &len_);
    arr = malloc(sizeof(long long) * len_);
    for (int i = 0; i < len_; i++) scanf("%lld", &arr[i]);
    fill();
    scanf("%d", &q);
    char op[10];
    while (q--) {
        scanf("%9s", op);
        if (strcmp(op, "hasNext") == 0) puts(has ? "true" : "false");
        else if (!has) puts("NONE");
        else if (strcmp(op, "peek") == 0) printf("%lld\n", cached);
        else { long long r = cached; fill(); printf("%lld\n", r); }
    }
    free(arr);
    return 0;
}
