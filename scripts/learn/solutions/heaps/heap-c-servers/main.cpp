#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<long long> w(n);
    for (auto& x : w) cin >> x;
    using F = pair<long long, int>;                  // (weight, index)
    using B = tuple<long long, long long, int>;      // (free time, weight, index)
    priority_queue<F, vector<F>, greater<F>> freeH;
    priority_queue<B, vector<B>, greater<B>> busy;
    for (int i = 0; i < n; i++) freeH.push({w[i], i});
    string out;
    for (int j = 0; j < m; j++) {
        long long d, t = j;
        cin >> d;
        auto release = [&](long long time) {
            while (!busy.empty() && get<0>(busy.top()) <= time) {
                auto [ft, wi, i] = busy.top();
                busy.pop();
                freeH.push({wi, i});
            }
        };
        release(t);
        if (freeH.empty()) { t = get<0>(busy.top()); release(t); }   // wait for the first server
        auto [wi, i] = freeH.top();
        freeH.pop();
        out += (j ? " " : "") + to_string(i);
        busy.push({t + d, wi, i});
    }
    cout << out << "\n";
}
