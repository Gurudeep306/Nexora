#include <stdio.h>
#include <stdlib.h>

typedef struct { long long w, v; } Item;
static Item it[100005];

static int byRate(const void* a, const void* b) {
    const Item *x = a, *y = b;
    long long l = y->v * x->w, r = x->v * y->w;     /* higher value per kilo first */
    return (l > r) - (l < r);
}

static long long gcd(long long a, long long b) { return b == 0 ? a : gcd(b, a % b); }

int main(void) {
    int n; long long W, S = 0, p = 0, q = 1;
    scanf("%d %lld", &n, &W);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &it[i].w, &it[i].v);
    qsort(it, n, sizeof(Item), byRate);
    for (int i = 0; i < n; i++) {
        if (it[i].w <= W) { S += it[i].v; W -= it[i].w; continue; }   /* take it whole */
        if (W > 0) { p = it[i].v * W; q = it[i].w; }                   /* cut the last item */
        break;
    }
    long long num = S * q + p, g = gcd(num, q);
    num /= g; q /= g;
    if (q == 1) printf("%lld\n", num); else printf("%lld/%lld\n", num, q);
    return 0;
}
