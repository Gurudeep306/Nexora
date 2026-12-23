#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int k; scanf("%d", &k);
    int *len = malloc(sizeof(int) * k), *start = malloc(sizeof(int) * k);
    long long *all = malloc(sizeof(long long) * 200005);
    int total = 0;
    for (int i = 0; i < k; i++) {
        scanf("%d", &len[i]);
        start[i] = total;
        for (int j = 0; j < len[i]; j++) scanf("%lld", &all[total++]);
    }
    /* queue of (list, position); every element enters at most once */
    int *ql = malloc(sizeof(int) * (total + k + 1)), *qp = malloc(sizeof(int) * (total + k + 1));
    int h = 0, tl = 0, any = 0;
    for (int i = 0; i < k; i++) if (len[i]) { ql[tl] = i; qp[tl++] = 0; }
    while (h < tl) {
        int i = ql[h], j = qp[h++];
        if (any) putchar(' ');
        printf("%lld", all[start[i] + j]);
        any = 1;
        if (j + 1 < len[i]) { ql[tl] = i; qp[tl++] = j + 1; }   /* back of the line */
    }
    puts(any ? "" : "EMPTY");
    return 0;
}
