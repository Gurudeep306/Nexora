#include <stdio.h>
#include <string.h>

int main(void) {
    long long cap[3], used[3] = {0, 0, 0};
    int q;
    scanf("%lld %lld %lld %d", &cap[0], &cap[1], &cap[2], &q);
    char op[8];
    while (q--) {
        int k; scanf("%7s %d", op, &k); k--;
        int r;
        if (strcmp(op, "park") == 0) { r = used[k] < cap[k]; if (r) used[k]++; }
        else { r = used[k] > 0; if (r) used[k]--; }
        puts(r ? "true" : "false");
    }
    return 0;
}
