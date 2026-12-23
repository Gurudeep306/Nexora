#include <stdio.h>

int main(void) {
    int m;
    if (scanf("%d", &m) != 1) return 0;
    for (int sub = m; ; sub = (sub - 1) & m) {
        printf("%d\n", sub);
        if (sub == 0) break;
    }
    return 0;
}
