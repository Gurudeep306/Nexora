#include <stdio.h>
#include <stdlib.h>

typedef struct { long long p, s; } Car;

static int cmp(const void *x, const void *y) {
    long long a = ((const Car *)x)->p, b = ((const Car *)y)->p;
    return a < b ? 1 : a > b ? -1 : 0;
}

int main(void) {
    int n;
    long long target;
    scanf("%d %lld", &n, &target);
    Car *car = malloc(sizeof(Car) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &car[i].p);
    for (int i = 0; i < n; i++) scanf("%lld", &car[i].s);
    qsort(car, n, sizeof(Car), cmp);
    long long topD = -1, topS = 1;
    int fleets = 0;
    for (int i = 0; i < n; i++) {
        long long d = target - car[i].p, s = car[i].s;
        if (fleets == 0 || d * topS > topD * s) { fleets++; topD = d; topS = s; }
    }
    printf("%d\n", fleets);
    return 0;
}
