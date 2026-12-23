#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    string p, w;
    cin >> p;
    for (int k = 1; k < n; k++) {
        cin >> w;
        size_t i = 0;
        while (i < p.size() && i < w.size() && p[i] == w[i]) i++;
        p.resize(i);
    }
    cout << (p.empty() ? "-" : p) << '\n';
}
