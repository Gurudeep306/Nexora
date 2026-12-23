#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    scanf("%d", &m);
    vector<long long> b(m);
    for (auto& x : b) scanf("%lld", &x);
    string s;
    int i = 0, j = 0;
    while (i < n && j < m) {
        if (a[i] < b[j]) i++;
        else if (a[i] > b[j]) j++;
        else {
            if (!s.empty()) s += ' ';
            s += to_string(a[i]);
            i++, j++;
        }
    }
    puts(s.empty() ? "NONE" : s.c_str());
}
