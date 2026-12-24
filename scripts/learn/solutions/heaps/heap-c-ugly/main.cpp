#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    cin >> n >> k;
    vector<long long> ps(k);
    for (auto& p : ps) cin >> p;
    const long long LIM = 1000000000000000000LL;
    priority_queue<long long, vector<long long>, greater<long long>> h;
    h.push(1);
    long long x = 1;
    for (int t = 0; t < n; t++) {
        x = h.top();
        while (!h.empty() && h.top() == x) h.pop();   // the same number can arrive several ways
        for (long long p : ps)
            if (x <= LIM / p) h.push(x * p);
    }
    cout << x << "\n";
}
