#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define SBITS 19
#define SCAP (1 << SBITS)
static char *skey[SCAP];
static int sid_[SCAP], nsids = 0;

static int sid_of(const char *s, int create) {
    unsigned h = 2166136261u;
    for (const char *p = s; *p; p++) h = (h ^ (unsigned char)*p) * 16777619u;
    int i = (int)(h & (SCAP - 1));
    while (skey[i] && strcmp(skey[i], s) != 0) i = (i + 1) & (SCAP - 1);
    if (skey[i]) return sid_[i];
    if (!create) return -1;
    skey[i] = malloc(strlen(s) + 1);
    strcpy(skey[i], s);
    sid_[i] = nsids;
    return nsids++;
}

#define MAXQ 200005
static int prv[MAXQ], nxt[MAXQ], fc[MAXQ], cnt[MAXQ];     /* node c = count c, 0 = sentinel */
static void unlink_(int c) { nxt[prv[c]] = nxt[c]; prv[nxt[c]] = prv[c]; }
static void insert_after(int a, int c) { prv[c] = a; nxt[c] = nxt[a]; prv[nxt[a]] = c; nxt[a] = c; }

int main(void) {
    int q, printed = 0;
    scanf("%d", &q);
    char op[8], k[16];
    while (q--) {
        scanf("%7s", op);
        if (strcmp(op, "inc") == 0) {
            scanf("%15s", k);
            int i = sid_of(k, 1), c = cnt[i];
            if (fc[c + 1] == 0) insert_after(c, c + 1);       /* c + 1 sits right after c */
            fc[c + 1]++;
            if (c > 0 && --fc[c] == 0) unlink_(c);
            cnt[i] = c + 1;
        } else if (strcmp(op, "dec") == 0) {
            scanf("%15s", k);
            int i = sid_of(k, 0);
            if (i < 0 || cnt[i] == 0) continue;
            int c = cnt[i];
            if (c > 1 && fc[c - 1] == 0) insert_after(prv[c], c - 1);   /* right before c */
            if (c > 1) fc[c - 1]++;
            cnt[i] = c - 1;
            if (--fc[c] == 0) unlink_(c);
        } else {
            printf("%d\n", op[1] == 'a' ? prv[0] : nxt[0]);
            printed = 1;
        }
    }
    if (!printed) puts("NONE");
    return 0;
}
