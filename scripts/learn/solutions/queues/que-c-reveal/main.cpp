#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n), res(n);
    for (auto &x : a) scanf("%lld", &x);
    sort(a.begin(), a.end());
    deque<int> pos;
    for (int i = 0; i < n; i++) pos.push_back(i);
    for (long long card : a) {
        res[pos.front()] = card;                // this position is revealed next
        pos.pop_front();
        if (!pos.empty()) { pos.push_back(pos.front()); pos.pop_front(); }   // next goes to the bottom
    }
    for (int i = 0; i < n; i++) printf(i + 1 == n ? "%lld\n" : "%lld ", res[i]);
}
