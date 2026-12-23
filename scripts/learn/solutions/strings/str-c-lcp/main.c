#include <stdio.h>

int main(void) {
    int n;
    char p[128], w[128];
    if (scanf("%d %127s", &n, p) != 2) return 0;
    for (int k = 1; k < n; k++) {
        scanf("%127s", w);
        int i = 0;
        while (p[i] && w[i] && p[i] == w[i]) i++;
        p[i] = '\0';
    }
    puts(p[0] ? p : "-");
    return 0;
}
