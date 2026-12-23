#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b, out;
    cin >> a >> b;
    size_t n = max(a.size(), b.size());
    for (size_t i = 0; i < n; i++) {
        if (i < a.size()) out += a[i];
        if (i < b.size()) out += b[i];
    }
    cout << out << '\n';
}
