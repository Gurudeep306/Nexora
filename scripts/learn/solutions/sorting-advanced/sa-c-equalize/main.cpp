#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<long long> b = a;
    nth_element(b.begin(), b.begin() + (n - 1) / 2, b.end());
    long long m = b[(n - 1) / 2], cost = 0;
    for (long long x : a) cost += llabs(x - m);
    printf("%lld\n", cost);
}
