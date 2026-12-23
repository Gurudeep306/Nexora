#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        int n;
        long long k;
        scanf("%d %lld", &n, &k);
        char from = 'A', via = 'B', to = 'C';
        while (true) {
            long long half = 1LL << (n - 1);
            if (k == half) break;                       // the largest disk's move
            if (k < half) { swap(via, to); }            // first block: from -> via
            else { k -= half; swap(from, via); }        // last block: via -> to
            n--;
        }
        printf("%c %c\n", from, to);
    }
}
