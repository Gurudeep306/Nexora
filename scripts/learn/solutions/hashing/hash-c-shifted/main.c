#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 10005
static char word[MAXN][12], key[MAXN][12];
static int idx[MAXN], gs[MAXN], ge[MAXN], gord[MAXN];

static int cmpw(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    int c = strcmp(key[x], key[y]);
    return c ? c : strcmp(word[x], word[y]);
}
static int cmpg(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    int lx = ge[x] - gs[x], ly = ge[y] - gs[y];
    for (int i = 0; i < lx && i < ly; i++) {
        int c = strcmp(word[idx[gs[x] + i]], word[idx[gs[y] + i]]);
        if (c) return c;
    }
    return lx - ly;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) {
        scanf("%11s", word[i]);
        int d = word[i][0] - 'a';
        for (int j = 0; word[i][j]; j++) key[i][j] = (char)('a' + (word[i][j] - 'a' - d + 26) % 26);
        key[i][strlen(word[i])] = 0;
        idx[i] = i;
    }
    qsort(idx, n, sizeof(int), cmpw);
    int m = 0;
    for (int i = 0; i < n;) {
        int j = i;
        while (j < n && strcmp(key[idx[j]], key[idx[i]]) == 0) j++;
        gs[m] = i; ge[m] = j; gord[m] = m; m++;
        i = j;
    }
    qsort(gord, m, sizeof(int), cmpg);
    printf("%d\n", m);
    for (int g = 0; g < m; g++) {
        int x = gord[g];
        for (int i = gs[x]; i < ge[x]; i++) printf(i > gs[x] ? " %s" : "%s", word[idx[i]]);
        putchar('\n');
    }
    return 0;
}
