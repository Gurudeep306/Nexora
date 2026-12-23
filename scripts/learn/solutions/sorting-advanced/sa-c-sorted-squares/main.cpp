#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n), out(n);
    for (auto& x : a) scanf("%lld", &x);
    int i = 0, j = n - 1;
    for (int k = n - 1; k >= 0; k--) {
        if (llabs(a[i]) > llabs(a[j])) { out[k] = a[i] * a[i]; i++; }
        else { out[k] = a[j] * a[j]; j--; }
    }
    string s;
    for (int k = 0; k < n; k++) { if (k) s += ' '; s += to_string(out[k]); }
    puts(s.c_str());
}
