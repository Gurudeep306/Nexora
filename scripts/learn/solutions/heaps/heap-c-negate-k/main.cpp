#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    priority_queue<long long, vector<long long>, greater<long long>> h;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        h.push(x);
    }
    while (k--) {                                    // always flip the smallest value
        long long v = h.top();
        h.pop();
        h.push(-v);
    }
    long long sum = 0;
    while (!h.empty()) { sum += h.top(); h.pop(); }
    cout << sum << "\n";
}
