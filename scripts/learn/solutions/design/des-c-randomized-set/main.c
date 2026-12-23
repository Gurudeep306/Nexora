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

static int pos[HCAP / 2];                /* by id: index in arr, or -1 */
static long long arr[HCAP / 2];

int main(void) {
    int q, n = 0;
    scanf("%d", &q);
    memset(pos, -1, sizeof pos);
    char op[8];
    while (q--) {
        long long x; scanf("%7s %lld", op, &x);
        if (op[0] == 'i') {
            int id = id_of(x, 1);
            if (pos[id] >= 0) { puts("false"); continue; }
            pos[id] = n; arr[n++] = x;
            puts("true");
        } else if (op[0] == 'r') {
            int id = id_of(x, 0);
            if (id < 0 || pos[id] < 0) { puts("false"); continue; }
            int i = pos[id];
            long long last = arr[n - 1];
            arr[i] = last; pos[id_of(last, 0)] = i;      /* fill the hole with the last element */
            n--; pos[id] = -1;
            puts("true");
        } else {
            if (x < n) printf("%lld\n", arr[x]); else puts("-1");
        }
    }
    return 0;
}
