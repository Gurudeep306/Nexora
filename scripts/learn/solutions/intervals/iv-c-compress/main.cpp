#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<long long> u = a;
    sort(u.begin(), u.end());
    u.erase(unique(u.begin(), u.end()), u.end());
    string out;
    for (int i = 0; i < n; i++) {
        out += to_string(lower_bound(u.begin(), u.end(), a[i]) - u.begin());
        out += i + 1 < n ? ' ' : '\n';
    }
    fputs(out.c_str(), stdout);
}
