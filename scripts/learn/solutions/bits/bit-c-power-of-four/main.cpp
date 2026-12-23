#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long n;
        scanf("%lld", &n);
        bool ok = n > 0 && (n & (n - 1)) == 0 && (n & 0x5555555555555555LL);   // one bit, at an even place
        puts(ok ? "YES" : "NO");
    }
}
