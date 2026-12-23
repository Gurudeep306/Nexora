#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> a(n), out(n);
    for (auto& x : a) scanf("%d", &x);
    int mx = *max_element(a.begin(), a.end());
    long long exp = 1;
    do {
        int cnt[10] = {0};
        for (int x : a) cnt[x / exp % 10]++;
        for (int d = 1; d < 10; d++) cnt[d] += cnt[d - 1];
        for (int i = n - 1; i >= 0; i--) out[--cnt[a[i] / exp % 10]] = a[i];   // right to left: stable
        a = out;
        for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", a[i]);
        printf("\n");
        exp *= 10;
    } while (exp <= mx);
}
