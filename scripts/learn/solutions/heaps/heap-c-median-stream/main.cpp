#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    priority_queue<long long> lo;                                    // the smaller half
    priority_queue<long long, vector<long long>, greater<long long>> hi;   // the larger half
    string out;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        if (lo.empty() || x <= lo.top()) lo.push(x); else hi.push(x);
        if (lo.size() > hi.size() + 1) { hi.push(lo.top()); lo.pop(); }
        else if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }
        if (lo.size() > hi.size()) out += to_string(lo.top()) + "\n";
        else {
            long long s = lo.top() + hi.top();
            out += to_string(s / 2) + (s % 2 ? ".5\n" : "\n");
        }
    }
    cout << out;
}
