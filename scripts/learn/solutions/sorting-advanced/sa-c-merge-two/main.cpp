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
    vector<long long> out;
    out.reserve(n + m);
    int i = 0, j = 0;
    while (i < n && j < m) out.push_back(a[i] <= b[j] ? a[i++] : b[j++]);
    while (i < n) out.push_back(a[i++]);
    while (j < m) out.push_back(b[j++]);
    string s;
    for (size_t k = 0; k < out.size(); k++) {
        if (k) s += ' ';
        s += to_string(out[k]);
    }
    puts(s.c_str());
}
