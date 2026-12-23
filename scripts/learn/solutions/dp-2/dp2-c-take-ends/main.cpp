#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    long long S = 0;
    for (auto& x : a) { scanf("%lld", &x); S += x; }
    vector<long long> diff(a);                         // rows of length 1
    for (int len = 2; len <= n; len++)
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            // diff[i] holds row i..j-1, diff[i + 1] holds row i+1..j (both of length len − 1)
            diff[i] = max(a[i] - diff[i + 1], a[j] - diff[i]);   // take left / take right
        }
    printf("%lld\n", (S + diff[0]) / 2);
}
