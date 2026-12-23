#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<int> a(n + 1);
    for (auto &x : a) cin >> x;
    int slow = a[0], fast = a[a[0]];
    while (slow != fast) { slow = a[slow]; fast = a[a[fast]]; }   // phase 1: meet inside the cycle
    slow = 0;                                                     // phase 2: restart at position 0
    while (slow != fast) { slow = a[slow]; fast = a[fast]; }      // meet at the cycle's entrance
    cout << slow << "\n";
}
