#include <stdio.h>

#define M (1 << 20)                               /* covers values up to 10^6 */
static int fw[M + 1];
static void add(int i, int d) { for (; i <= M; i += i & -i) fw[i] += d; }

int main(void) {
    int q, total = 0;
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        char op;
        int x;
        scanf(" %c %d", &op, &x);
        if (op == '+') { add(x, 1); total++; }
        else if (op == '-') { add(x, -1); total--; }
        else if (total < x) puts("-1");
        else {
            int pos = 0, k = x;
            for (int step = M; step > 0; step /= 2)              /* Fenwick walk: largest pos with count(pos) < k */
                if (pos + step <= M && fw[pos + step] < k) { pos += step; k -= fw[pos]; }
            printf("%d\n", pos + 1);
        }
    }
    return 0;
}
