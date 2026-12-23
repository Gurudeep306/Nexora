#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005
long long val[MAXN];
int L[MAXN], R[MAXN], bufA[MAXN], bufB[MAXN];
int cnt = 0;
char t[32];

int readNode(void) {
    if (scanf("%31s", t) != 1 || t[0] == '#') return 0;
    int x = ++cnt;
    val[x] = atoll(t);
    L[x] = readNode();
    R[x] = readNode();
    return x;
}

int main(void) {
    int m;
    if (scanf("%d", &m) != 1) return 0;
    readNode();
    int *cur = bufA, *nxt = bufB;
    int curLen = 1;
    cur[0] = 1;
    while (curLen > 0) {
        int nxtLen = 0;
        for (int i = 0; i < curLen; i++) {
            int x = cur[i];
            printf(i + 1 < curLen ? "%lld " : "%lld\n", val[x]);
            if (L[x]) nxt[nxtLen++] = L[x];
            if (R[x]) nxt[nxtLen++] = R[x];
        }
        int *tmp = cur; cur = nxt; nxt = tmp;
        curLen = nxtLen;
    }
    return 0;
}
