#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    priority_queue<long long, vector<long long>, greater<long long>> h;   // min-heap of k + 1
    string out;
    auto emit = [&]() { out += (out.empty() ? "" : " ") + to_string(h.top()); h.pop(); };
    for (int i = 0; i < n; i++) {
        h.push(a[i]);
        if ((int)h.size() > k) emit();             // the window holds k + 1 values
    }
    while (!h.empty()) emit();
    cout << out << "\n";
}
