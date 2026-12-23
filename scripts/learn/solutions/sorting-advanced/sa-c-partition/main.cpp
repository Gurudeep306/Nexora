#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    long long p = a[n - 1];
    int i = -1;
    for (int j = 0; j < n - 1; j++)
        if (a[j] <= p) swap(a[++i], a[j]);
    swap(a[i + 1], a[n - 1]);
    string s = to_string(i + 1) + "\n";
    for (int k = 0; k < n; k++) { if (k) s += ' '; s += to_string(a[k]); }
    puts(s.c_str());
}
