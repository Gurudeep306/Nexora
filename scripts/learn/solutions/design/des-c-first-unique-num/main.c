#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define HBITS 20
#define MAXK 300005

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

static int cnt[MAXK];
static long long num[MAXK];

static void add(long long x) {
    int i = id_of(x, 1);
    num[i] = x;
    int c = ++cnt[i];
    if (c == 1) dll_push_back(i);
    else if (c == 2) dll_unlink(i);
}

int main(void) {
    int n, q, printed = 0;
    dll_init();
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); add(x); }
    scanf("%d", &q);
    char op[8];
    while (q--) {
        scanf("%7s", op);
        if (op[0] == 'a') { long long x; scanf("%lld", &x); add(x); }
        else {
            printed = 1;
            if (nxt[HEAD] == HEAD) puts("-1");
            else printf("%lld\n", num[nxt[HEAD]]);
        }
    }
    if (!printed) puts("NONE");
    return 0;
}
