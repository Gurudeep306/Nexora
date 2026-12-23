#include <stdio.h>

long long v[100005], best[100005];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%lld", &v[i]);
    best[n] = 0;                                       /* nothing left */
    for (int i = n - 1; i >= 0; i--) {
        long long take = 0, b = 0;
        int first = 1;
        for (int k = 1; k <= 3 && i + k <= n; k++) {
            take += v[i + k - 1];
            long long c = take - best[i + k];          /* the opponent moves next */
            if (first || c > b) { b = c; first = 0; }
        }
        best[i] = b;
    }
    puts(best[0] > 0 ? "First" : best[0] < 0 ? "Second" : "Tie");
    return 0;
}
