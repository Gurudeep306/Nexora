#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<long long> keys = a;
    sort(keys.begin(), keys.end());
    keys.erase(unique(keys.begin(), keys.end()), keys.end());
    string s;
    for (int i = 0; i < n; i++) {
        if (i) s += ' ';
        s += to_string(lower_bound(keys.begin(), keys.end(), a[i]) - keys.begin());
    }
    puts(s.c_str());
}
