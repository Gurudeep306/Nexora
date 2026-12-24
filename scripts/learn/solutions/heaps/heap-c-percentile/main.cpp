#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long p;
    cin >> n >> p;
    priority_queue<long long> lo;                                    // the r smallest
    priority_queue<long long, vector<long long>, greater<long long>> hi;
    string out;
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        if (!lo.empty() && x < lo.top()) { lo.push(x); hi.push(lo.top()); lo.pop(); }
        else hi.push(x);
        long long r = (p * i + 99) / 100;
        while ((long long)lo.size() < r) { lo.push(hi.top()); hi.pop(); }
        out += (i > 1 ? " " : "") + to_string(lo.top());
    }
    cout << out << "\n";
}
