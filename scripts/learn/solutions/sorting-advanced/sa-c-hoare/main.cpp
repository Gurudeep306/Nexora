#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    long long p = a[0];
    int i = -1, j = n;
    while (true) {
        do j--; while (a[j] > p);
        do i++; while (a[i] < p);
        if (i < j) swap(a[i], a[j]);
        else break;
    }
    string s = to_string(j) + "\n";
    for (int k = 0; k < n; k++) { if (k) s += ' '; s += to_string(a[k]); }
    puts(s.c_str());
}
