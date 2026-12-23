#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    priority_queue<long long> lo;                                   // lower half: max-heap
    priority_queue<long long, vector<long long>, greater<>> hi;     // upper half: min-heap
    string out;
    for (int i = 0; i < n; i++) {
        long long x; cin >> x;
        if (lo.empty() || x <= lo.top()) lo.push(x); else hi.push(x);
        if (lo.size() > hi.size() + 1) { hi.push(lo.top()); lo.pop(); }   // keep |lo| = |hi| or |hi| + 1
        else if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }
        if (i) out += ' ';
        out += to_string(lo.top());                                 // the lower median
    }
    cout << out << "\n";
}
