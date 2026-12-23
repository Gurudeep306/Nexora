#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, x;
    cin >> n >> x;
    unordered_map<int, long long> seen;
    seen.reserve(2 * n);
    long long pairs = 0;
    for (int i = 0; i < n; i++) {
        int a;
        cin >> a;
        auto it = seen.find(a ^ x);
        if (it != seen.end()) pairs += it->second;
        seen[a]++;
    }
    cout << pairs << '\n';
}
