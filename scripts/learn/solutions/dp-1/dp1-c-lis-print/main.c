#include <stdio.h>

long long a[2000];
int from[2000];

int main(void) {
    int n, L = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int i = n - 1; i >= 0; i--) {              /* longest run starting at i */
        from[i] = 1;
        for (int j = i + 1; j < n; j++)
            if (a[j] > a[i] && from[j] + 1 > from[i]) from[i] = from[j] + 1;
        if (from[i] > L) L = from[i];
    }
    printf("%d\n", L);
    int prev = -1;
    for (int need = L; need >= 1; need--) {         /* smallest value that can still finish */
        int pick = -1;
        for (int j = prev + 1; j < n; j++)
            if (from[j] == need && (prev < 0 || a[j] > a[prev]) && (pick < 0 || a[j] < a[pick])) pick = j;
        printf("%lld%c", a[pick], need > 1 ? ' ' : '\n');
        prev = pick;
    }
    return 0;
}
