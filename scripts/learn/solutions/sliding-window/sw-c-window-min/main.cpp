#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    deque<int> dq;
    string out;
    for (int r = 0; r < n; r++) {
        while (!dq.empty() && a[dq.back()] >= a[r]) dq.pop_back();   // never a minimum again
        dq.push_back(r);
        if (dq.front() == r - k) dq.pop_front();
        if (r >= k - 1) {
            if (!out.empty()) out += ' ';
            out += to_string(a[dq.front()]);
        }
    }
    cout << out << '\n';
}
