#include <bits/stdc++.h>
using namespace std;

long long part(const string &s, size_t &i) {
    long long v = 0;
    while (i < s.size() && s[i] != '.') v = v * 10 + (s[i++] - '0');
    if (i < s.size()) i++;
    return v;
}

int main() {
    string a, b;
    cin >> a >> b;
    size_t i = 0, j = 0;
    int r = 0;
    while ((i < a.size() || j < b.size()) && r == 0) {
        long long x = part(a, i), y = part(b, j);
        if (x != y) r = x < y ? -1 : 1;
    }
    cout << r << '\n';
}
