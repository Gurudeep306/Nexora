#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long n;
        scanf("%lld", &n);
        puts(n > 0 && (n & (n - 1)) == 0 ? "YES" : "NO");   // exactly one 1 bit
    }
}
