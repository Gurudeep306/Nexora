#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        int n;
        scanf("%d", &n);
        long long f = 1;
        for (int i = 2; i <= n; i++) f *= i;          // 20! < 2^63
        int h = 0;
        while ((1LL << h) < f) h++;
        printf("%d\n", h);
    }
}
