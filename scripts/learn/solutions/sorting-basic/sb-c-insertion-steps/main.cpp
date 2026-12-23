#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    auto print = [&]() { for (int i = 0; i < n; i++) cout << a[i] << (i + 1 < n ? ' ' : '\n'); };
    if (n == 1) print();
    for (int i = 1; i < n; i++) {
        long long key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
        print();                                     // one line per insertion
    }
}
