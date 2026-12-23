#include <bits/stdc++.h>
using namespace std;

long long rev(long long n) {
    long long acc = 0;                       // rev(n, acc) as a loop
    while (n > 0) { acc = acc * 10 + n % 10; n /= 10; }
    return acc;
}

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long n;
        scanf("%lld", &n);
        printf("%lld\n", rev(n));
    }
}
