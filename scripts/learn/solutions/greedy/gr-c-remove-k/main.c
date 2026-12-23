#include <stdio.h>
#include <string.h>

static char num[200005], st[200005];

int main(void) {
    int k, top = 0;
    scanf("%200000s %d", num, &k);
    int n = (int)strlen(num);
    for (int i = 0; i < n; i++) {
        while (k && top && st[top - 1] > num[i]) { top--; k--; }   /* a bigger digit before a smaller one */
        st[top++] = num[i];
    }
    top -= k;                                   /* leftover removals from the end */
    int i = 0;
    while (i < top && st[i] == '0') i++;
    if (i == top) puts("0");
    else { st[top] = '\0'; puts(st + i); }
    return 0;
}
