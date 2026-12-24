#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    priority_queue<pair<long long, int>> h;          // (value, index), largest on top
    string out;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        h.push({x, i});
        if (i >= k - 1) {
            while (h.top().second <= i - k) h.pop();  // the top left the window: drop it now
            out += (out.empty() ? "" : " ") + to_string(h.top().first);
        }
    }
    cout << out << "\n";
}
