#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long lim;
    cin >> n >> lim;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    deque<int> mx, mn;
    int l = 0;
    long long count = 0;
    for (int r = 0; r < n; r++) {
        while (!mx.empty() && a[mx.back()] <= a[r]) mx.pop_back();
        mx.push_back(r);
        while (!mn.empty() && a[mn.back()] >= a[r]) mn.pop_back();
        mn.push_back(r);
        while (a[mx.front()] - a[mn.front()] > lim) {
            l++;
            if (mx.front() < l) mx.pop_front();
            if (mn.front() < l) mn.pop_front();
        }
        count += r - l + 1;                          // every start from l to r is valid
    }
    cout << count << '\n';
}
