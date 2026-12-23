#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    priority_queue<long long, vector<long long>, greater<long long>> h;   // min-heap
    for (int i = 0; i < n; i++) { long long x; cin >> x; h.push(x); }
    long long cost = 0;
    while (h.size() > 1) {
        long long a = h.top(); h.pop();
        long long b = h.top(); h.pop();            // the two shortest ropes
        cost += a + b;
        h.push(a + b);
    }
    cout << cost << "\n";
}
