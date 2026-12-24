#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    priority_queue<long long, vector<long long>, greater<long long>> h;
    string out;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        if ((int)h.size() < k) h.push(x);
        else if (x > h.top()) { h.pop(); h.push(x); }
        out += (i ? " " : "") + to_string((int)h.size() == k ? h.top() : -1);
    }
    cout << out << "\n";
}
