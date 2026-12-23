#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long L;
    scanf("%d %lld", &n, &L);
    vector<long long> w(n);
    for (auto& x : w) scanf("%lld", &x);
    sort(w.begin(), w.end());
    int i = 0, j = n - 1, boats = 0;
    while (i <= j) {
        if (w[i] + w[j] <= L) i++;
        j--;
        boats++;
    }
    printf("%d\n", boats);
}
