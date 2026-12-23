#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long K;
    scanf("%d %lld", &n, &K);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    sort(a.begin(), a.end());
    long long cnt = 0;
    int i = 0, j = n - 1;
    while (i < j) {
        if (a[i] + a[j] <= K) { cnt += j - i; i++; }
        else j--;
    }
    printf("%lld\n", cnt);
}
