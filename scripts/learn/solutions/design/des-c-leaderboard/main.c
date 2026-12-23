#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define P 10001
static long long score[P];
static char present[P];
static long long heap[P]; static int hn;          /* min-heap of the best k */

static void hpush(long long x) {
    int i = hn++;
    heap[i] = x;
    while (i > 0 && heap[(i - 1) / 2] > heap[i]) { long long t = heap[i]; heap[i] = heap[(i - 1) / 2]; heap[(i - 1) / 2] = t; i = (i - 1) / 2; }
}
static void hpop(void) {
    heap[0] = heap[--hn];
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < hn && heap[l] < heap[m]) m = l;
        if (r < hn && heap[r] < heap[m]) m = r;
        if (m == i) break;
        long long t = heap[i]; heap[i] = heap[m]; heap[m] = t; i = m;
    }
}

int main(void) {
    int q, printed = 0;
    scanf("%d", &q);
    char op[8];
    while (q--) {
        scanf("%7s", op);
        if (op[0] == 'a') { int p; long long s; scanf("%d %lld", &p, &s); score[p] += s; present[p] = 1; }
        else if (op[0] == 'r') { int p; scanf("%d", &p); score[p] = 0; present[p] = 0; }
        else {
            int k; scanf("%d", &k);
            hn = 0;
            for (int p = 1; p < P; p++) if (present[p]) {
                hpush(score[p]);
                if (hn > k) hpop();                  /* drop the smallest */
            }
            long long sum = 0;
            for (int i = 0; i < hn; i++) sum += heap[i];
            printf("%lld\n", sum);
            printed = 1;
        }
    }
    if (!printed) puts("NONE");
    return 0;
}
