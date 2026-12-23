#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        unsigned long long n;
        scanf("%llu", &n);
        int c = 0;
        while (n) { n &= n - 1; c++; }    // each step clears the lowest 1 bit
        printf("%d\n", c);
    }
}
