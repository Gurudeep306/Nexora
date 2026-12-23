#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    priority_queue<long long, vector<long long>, greater<long long>> heap;  // the k highest so far
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        heap.push(x);
        if ((int)heap.size() > k) heap.pop();   // drop the smallest
    }
    cout << heap.top() << '\n';
}
