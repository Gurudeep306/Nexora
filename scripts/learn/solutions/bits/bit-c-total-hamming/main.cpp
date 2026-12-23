#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> a(n);
    for (int &v : a) scanf("%d", &v);
    long long total = 0;
    for (int b = 0; b < 31; b++) {
        long long c = 0;
        for (int v : a) c += v >> b & 1;
        total += c * (n - c);           // pairs that differ at bit b
    }
    printf("%lld\n", total);
}
