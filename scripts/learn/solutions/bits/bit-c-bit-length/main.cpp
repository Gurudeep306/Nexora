#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        unsigned long long n;
        scanf("%llu", &n);
        int len = 0;
        while (n) { n >>= 1; len++; }   // one shift per binary digit
        printf("%d\n", len);
    }
}
