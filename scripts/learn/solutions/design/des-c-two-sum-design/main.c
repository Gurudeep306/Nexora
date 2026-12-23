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

static int cnt[HCAP / 2];
static long long num[HCAP / 2];          /* the distinct numbers, by id */

int main(void) {
    int q, printed = 0;
    scanf("%d", &q);
    char op[8];
    while (q--) {
        long long x; scanf("%7s %lld", op, &x);
        if (op[0] == 'a') { int id = id_of(x, 1); num[id] = x; cnt[id]++; continue; }
        int ok = 0;
        for (int a = 0; a < nids && !ok; a++) {
            long long b = x - num[a];
            int j = id_of(b, 0);
            if (j >= 0 && (j != a || cnt[a] > 1)) ok = 1;
        }
        puts(ok ? "true" : "false");
        printed = 1;
    }
    if (!printed) puts("NONE");
    return 0;
}
