#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    size_t cap; int q; cin >> cap >> q;
    list<pair<long long, long long>> order;                         // least -> most recently used
    unordered_map<long long, list<pair<long long, long long>>::iterator> where;
    string out, op;
    while (q--) {
        long long k; cin >> op >> k;
        auto it = where.find(k);
        if (op == "get") {
            if (it == where.end()) { out += "-1\n"; continue; }
            order.splice(order.end(), order, it->second);           // just used: move to the end
            out += to_string(it->second->second); out += '\n';
        } else {
            long long v; cin >> v;
            if (it != where.end()) {
                it->second->second = v;
                order.splice(order.end(), order, it->second);
            } else {
                order.push_back({k, v});
                where[k] = prev(order.end());
                if (order.size() > cap) {                           // forget the least recently used
                    where.erase(order.front().first);
                    order.pop_front();
                }
            }
        }
    }
    cout << out;
}
