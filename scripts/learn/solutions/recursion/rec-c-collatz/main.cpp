#include <bits/stdc++.h>
using namespace std;

int steps(long long n) {                  // the tail call, written as a loop
    int c = 0;
    while (n != 1) { n = (n % 2 == 0) ? n / 2 : 3 * n + 1; c++; }
    return c;
}

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long n;
        scanf("%lld", &n);
        printf("%d\n", steps(n));
    }
}
