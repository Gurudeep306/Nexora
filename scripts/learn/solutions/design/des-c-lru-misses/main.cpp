#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int c, n;
    cin >> c >> n;
    list<long long> order;                                   // front = least recently used
    unordered_map<long long, list<long long>::iterator> where;
    where.reserve(2 * c + 16);
    long long faults = 0;
    for (int i = 0; i < n; i++) {
        long long p; cin >> p;
        auto it = where.find(p);
        if (it != where.end()) { order.splice(order.end(), order, it->second); continue; }   // hit
        faults++;
        order.push_back(p);
        where[p] = prev(order.end());
        if ((int)order.size() > c) { where.erase(order.front()); order.pop_front(); }
    }
    cout << faults << "\n";
}
