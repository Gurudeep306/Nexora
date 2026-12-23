#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long n;
        int i, j;
        scanf("%lld %d %d", &n, &i, &j);
        printf("%lld\n", (n >> i) & ((1LL << (j - i + 1)) - 1));   // slide down, keep the block
    }
}
