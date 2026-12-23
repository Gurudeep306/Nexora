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

static int cnt[SCAP / 2];
static char *word[SCAP / 2];

/* 1 if word a ranks above word b: more frequent, then alphabetical */
static int better(int a, int b) {
    if (cnt[a] != cnt[b]) return cnt[a] > cnt[b];
    return strcmp(word[a], word[b]) < 0;
}

int main(void) {
    int q, printed = 0;
    scanf("%d", &q);
    char op[8], w[16];
    int best[16];
    while (q--) {
        scanf("%7s", op);
        if (op[0] == 'a') {
            scanf("%15s", w);
            int id = sid_of(w, 1);
            if (!word[id]) { word[id] = malloc(strlen(w) + 1); strcpy(word[id], w); }
            cnt[id]++;
            continue;
        }
        int k; scanf("%d", &k);
        /* keep the best k in a small sorted array (k <= 10) */
        int nb = 0;
        for (int id = 0; id < nsids; id++) {
            if (nb == k && !better(id, best[k - 1])) continue;
            int j = nb < k ? nb++ : k - 1;
            while (j > 0 && better(id, best[j - 1])) { best[j] = best[j - 1]; j--; }
            best[j] = id;
        }
        for (int i = 0; i < nb; i++) { if (i) putchar(' '); fputs(word[best[i]], stdout); }
        puts(nb ? "" : "-");
        printed = 1;
    }
    if (!printed) puts("NONE");
    return 0;
}
