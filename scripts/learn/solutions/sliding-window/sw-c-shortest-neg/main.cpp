#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long S;
    cin >> n >> S;
    vector<long long> P(n + 1, 0);
    for (int i = 0; i < n; i++) { long long x; cin >> x; P[i + 1] = P[i] + x; }
    deque<int> dq;                                   // start indices with increasing P
    int best = n + 1;
    for (int j = 0; j <= n; j++) {
        while (!dq.empty() && P[j] - P[dq.front()] >= S) { best = min(best, j - dq.front()); dq.pop_front(); }
        while (!dq.empty() && P[dq.back()] >= P[j]) dq.pop_back();   // j is a better start
        dq.push_back(j);
    }
    cout << (best > n ? -1 : best) << '\n';
}
