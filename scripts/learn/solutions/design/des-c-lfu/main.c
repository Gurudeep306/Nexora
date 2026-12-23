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

/* Nodes 0..MAXK-1 are keys; node MAXK + f is the sentinel of the list for count f. */
static int prv[2 * MAXK + 2], nxt[2 * MAXK + 2];
static long long val[MAXK];
static int freq[MAXK];
static char in[MAXK];

static void unlink_(int x) { nxt[prv[x]] = nxt[x]; prv[nxt[x]] = prv[x]; }
static void push_back(int s, int x) { prv[x] = prv[s]; nxt[x] = s; nxt[prv[s]] = x; prv[s] = x; }
static int empty_(int s) { return nxt[s] == s; }

static int minf = 0;
static void touch(int x) {
    int f = freq[x];
    unlink_(x);
    if (empty_(MAXK + f) && minf == f) minf = f + 1;
    freq[x] = f + 1;
    push_back(MAXK + f + 1, x);
}

int main(void) {
    int cap, q, size = 0, printed = 0;
    scanf("%d %d", &cap, &q);
    for (int s = MAXK; s < 2 * MAXK + 2; s++) prv[s] = nxt[s] = s;
    char op[8];
    while (q--) {
        long long k; scanf("%7s %lld", op, &k);
        int x = id_of(k, 1);
        if (op[0] == 'g') {
            printed = 1;
            if (!in[x]) { puts("-1"); continue; }
            touch(x);
            printf("%lld\n", val[x]);
            continue;
        }
        long long v; scanf("%lld", &v);
        if (in[x]) { val[x] = v; touch(x); continue; }
        if (size == cap) {                                   /* evict first */
            int old = nxt[MAXK + minf];
            unlink_(old);
            in[old] = 0; size--;
        }
        in[x] = 1; size++;
        val[x] = v; freq[x] = 1;
        push_back(MAXK + 1, x);
        minf = 1;
    }
    if (!printed) puts("NONE");
    return 0;
}
