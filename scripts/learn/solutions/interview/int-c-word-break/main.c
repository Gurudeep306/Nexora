#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* No hash set in C: sort the words and look pieces up with binary search. */
static char text[5005], words[1000][24];
static char *sorted[1000];

static int cmpWord(const void *x, const void *y) { return strcmp(*(char *const *)x, *(char *const *)y); }

int main(void) {
    int m;
    if (scanf("%5004s %d", text, &m) != 2) return 0;
    int L = 0;
    for (int i = 0; i < m; i++) {
        scanf("%23s", words[i]);
        sorted[i] = words[i];
        if ((int)strlen(words[i]) > L) L = strlen(words[i]);
    }
    qsort(sorted, m, sizeof(char *), cmpWord);
    int n = strlen(text);
    char *ok = calloc(n + 1, 1), piece[24], *key = piece;
    ok[0] = 1;                                              /* the empty prefix is cut */
    for (int i = 1; i <= n; i++)
        for (int len = 1; len <= L && len <= i && !ok[i]; len++) {
            if (!ok[i - len]) continue;
            memcpy(piece, text + i - len, len); piece[len] = 0;
            if (bsearch(&key, sorted, m, sizeof(char *), cmpWord)) ok[i] = 1;   /* last piece is a word */
        }
    printf("%s\n", ok[n] ? "YES" : "NO");
    free(ok);
    return 0;
}
