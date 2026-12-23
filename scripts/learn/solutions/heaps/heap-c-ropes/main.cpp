#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    priority_queue<long long, vector<long long>, greater<long long>> h(a.begin(), a.end());
    long long cost = 0;
    while (h.size() > 1) {                           // join the two shortest
        long long x = h.top(); h.pop();
        long long y = h.top(); h.pop();
        cost += x + y;
        h.push(x + y);
    }
    cout << cost << "\n";
}
