#include <bits/stdc++.h>
using namespace std;

vector<long long> a;

long long sum(int i) {
    if (i == (int)a.size()) return 0;   // the empty suffix
    return a[i] + sum(i + 1);           // trust the rest
}

int main() {
    int n;
    cin >> n;
    a.resize(n);
    for (auto &x : a) cin >> x;
    cout << sum(0) << "\n";
}
