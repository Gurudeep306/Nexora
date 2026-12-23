#include <stdio.h>

static int n;
static long long a[300];

static void print(void) {
    for (int i = 0; i < n; i++) printf(i + 1 < n ? "%lld " : "%lld\n", a[i]);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    if (n == 1) print();
    for (int i = 1; i < n; i++) {
        long long key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
        print();
    }
    return 0;
}
