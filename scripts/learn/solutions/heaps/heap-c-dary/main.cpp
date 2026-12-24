#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, d;
    cin >> n >> d;
    vector<long long> a;
    a.reserve(n);
    for (int t = 0; t < n; t++) {
        long long x;
        cin >> x;
        a.push_back(x);
        int i = t;
        while (i > 0 && a[(i - 1) / d] > a[i]) {   // parent in a d-ary heap
            swap(a[i], a[(i - 1) / d]);
            i = (i - 1) / d;
        }
    }
    for (int i = 0; i < n; i++) cout << (i ? " " : "") << a[i];
    cout << "\n";
}
