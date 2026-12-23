#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, k; cin >> n >> k;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    deque<int> dq;                                   // indices; their values fall front to back
    string out;
    for (int i = 0; i < n; i++) {
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();   // can never win again
        dq.push_back(i);
        if (dq.front() <= i - k) dq.pop_front();     // left the window
        if (i >= k - 1) {
            if (!out.empty()) out += ' ';
            out += to_string(a[dq.front()]);         // the front is the maximum
        }
    }
    cout << out << "\n";
}
