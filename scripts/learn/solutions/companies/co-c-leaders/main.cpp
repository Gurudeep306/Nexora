#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n), lead;
    for (auto &x : a) cin >> x;
    long long best = LLONG_MIN;                       // maximum of everything to the right
    for (int i = n - 1; i >= 0; i--)
        if (a[i] > best) { lead.push_back(a[i]); best = a[i]; }
    reverse(lead.begin(), lead.end());                // back to original order
    for (size_t i = 0; i < lead.size(); i++) cout << lead[i] << (i + 1 < lead.size() ? ' ' : '\n');
}
