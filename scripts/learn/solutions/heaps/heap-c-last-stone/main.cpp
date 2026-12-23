#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    priority_queue<long long> h;                     // max-heap
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        h.push(x);
    }
    while (h.size() > 1) {
        long long y = h.top(); h.pop();
        long long x = h.top(); h.pop();
        if (y != x) h.push(y - x);
    }
    cout << (h.empty() ? 0 : h.top()) << "\n";
}
