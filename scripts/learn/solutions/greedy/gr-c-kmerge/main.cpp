#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    long long n, k; cin >> n >> k;
    priority_queue<long long, vector<long long>, greater<long long>> pq;
    for (int i = 0; i < n; i++) { long long x; cin >> x; pq.push(x); }
    long long m = n;
    while ((m - 1) % (k - 1)) { pq.push(0); m++; }   // empty files make the tree full
    long long cost = 0;
    while (pq.size() > 1) {
        long long t = 0;
        for (int j = 0; j < k; j++) { t += pq.top(); pq.pop(); }   // the k smallest
        cost += t;
        pq.push(t);
    }
    cout << cost << "\n";
}
