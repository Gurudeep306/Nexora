#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* No hash map in C: give each word its key (sorted letters), then sort the words by
   (key, word). Equal keys become neighbours, already in word order. */
typedef struct { char w[24], key[24]; } Word;

static int bykey(const void *x, const void *y) {
    const Word *p = x, *q = y;
    int c = strcmp(p->key, q->key);
    return c ? c : strcmp(p->w, q->w);
}
static int bychar(const void *x, const void *y) { return *(const char *)x - *(const char *)y; }

typedef struct { int from, to; } Group;   /* words[from..to) */
static Word *words;
static int bygroup(const void *x, const void *y) {
    const Group *p = x, *q = y;
    for (int i = 0; p->from + i < p->to && q->from + i < q->to; i++) {
        int c = strcmp(words[p->from + i].w, words[q->from + i].w);
        if (c) return c;
    }
    return (p->to - p->from) - (q->to - q->from);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    words = malloc(n * sizeof *words);
    for (int i = 0; i < n; i++) {
        scanf("%23s", words[i].w);
        strcpy(words[i].key, words[i].w);
        qsort(words[i].key, strlen(words[i].key), 1, bychar);
    }
    qsort(words, n, sizeof *words, bykey);
    Group *gs = malloc(n * sizeof *gs);
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (i == 0 || strcmp(words[i].key, words[i - 1].key)) gs[k++].from = i;
        gs[k - 1].to = i + 1;
    }
    qsort(gs, k, sizeof *gs, bygroup);                  /* by first word (then the rest) */
    printf("%d\n", k);
    for (int g = 0; g < k; g++)
        for (int i = gs[g].from; i < gs[g].to; i++) printf("%s%c", words[i].w, i + 1 < gs[g].to ? ' ' : '\n');
    free(words); free(gs);
    return 0;
}
