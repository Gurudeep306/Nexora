#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXK 200005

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

static int prv[MAXK + 1], nxt[MAXK + 1];
#define HEAD MAXK
static void dll_init(void) { prv[HEAD] = nxt[HEAD] = HEAD; }
static void dll_unlink(int x) { nxt[prv[x]] = nxt[x]; prv[nxt[x]] = prv[x]; }
static void dll_push_back(int x) { prv[x] = prv[HEAD]; nxt[x] = HEAD; nxt[prv[HEAD]] = x; prv[HEAD] = x; }

static char in[MAXK];

int main(void) {
    int c, n, size = 0;
    long long faults = 0;
    scanf("%d %d", &c, &n);
    dll_init();
    for (int i = 0; i < n; i++) {
        long long p; scanf("%lld", &p);
        int x = id_of(p, 1);
        if (in[x]) { dll_unlink(x); dll_push_back(x); continue; }   /* hit */
        faults++;
        in[x] = 1; size++;
        dll_push_back(x);
        if (size > c) { int old = nxt[HEAD]; dll_unlink(old); in[old] = 0; size--; }
    }
    printf("%lld\n", faults);
    return 0;
}
