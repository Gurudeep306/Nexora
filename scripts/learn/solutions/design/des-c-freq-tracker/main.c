#include <stdio.h>
#include <stdlib.h>
#include <string.h>


#ifndef HBITS
#define HBITS 19
#endif
#define HCAP (1 << HBITS)
static long long hkey[HCAP];
static int hid[HCAP], nids = 0;
static char hused[HCAP];

/* dense id of key k; -1 if absent and create is 0 */
static int id_of(long long k, int create) {
    unsigned long long h = (unsigned long long)k * 11400714819323198485ull;
    int i = (int)(h >> (64 - HBITS));
    while (hused[i] && hkey[i] != k) i = (i + 1) & (HCAP - 1);
    if (hused[i]) return hid[i];
    if (!create) return -1;
    hused[i] = 1; hkey[i] = k; hid[i] = nids;
    return nids++;
}

static int cnt[HCAP / 2], *fc;

int main(void) {
    int q, printed = 0;
    scanf("%d", &q);
    fc = calloc((size_t)q + 2, sizeof(int));     /* fc[f] = numbers with exactly f copies */
    char op[8];
    for (int i = 0; i < q; i++) {
        long long x; scanf("%7s %lld", op, &x);
        if (op[0] == 'a') {
            int j = id_of(x, 1);
            fc[cnt[j]]--; cnt[j]++; fc[cnt[j]]++;
        } else if (op[0] == 'd') {
            int j = id_of(x, 0);
            if (j < 0 || cnt[j] == 0) continue;
            fc[cnt[j]]--; cnt[j]--; fc[cnt[j]]++;
        } else {
            puts(x <= q && fc[x] > 0 ? "true" : "false");
            printed = 1;
        }
    }
    if (!printed) puts("NONE");
    free(fc);
    return 0;
}
