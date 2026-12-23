#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long l, r;
        scanf("%lld %lld", &l, &r);
        int s = 0;
        while (l != r) { l >>= 1; r >>= 1; s++; }   // strip bits until only the shared prefix is left
        printf("%lld\n", l << s);
    }
}
