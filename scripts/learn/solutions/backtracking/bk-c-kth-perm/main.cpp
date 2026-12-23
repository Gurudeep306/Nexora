#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; unsigned long long k;
    cin >> n >> k;
    vector<unsigned long long> fact(n + 1, 1);
    for (int i = 1; i <= n; i++) fact[i] = fact[i - 1] * i;
    vector<int> items;
    for (int i = 1; i <= n; i++) items.push_back(i);
    k--;                                          // count from 0
    for (int m = n; m >= 1; m--) {
        unsigned long long q = k / fact[m - 1];   // whole blocks to skip
        k %= fact[m - 1];
        cout << items[q] << (m > 1 ? ' ' : '\n');
        items.erase(items.begin() + q);
    }
}
