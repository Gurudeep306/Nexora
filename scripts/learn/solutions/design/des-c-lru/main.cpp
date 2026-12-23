#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int cap, q;
    cin >> cap >> q;
    list<pair<long long, long long>> order;                       // front = least recent
    unordered_map<long long, list<pair<long long, long long>>::iterator> where;
    where.reserve(2 * cap + 16);
    string op, out;
    while (q--) {
        long long k;
        cin >> op >> k;
        auto it = where.find(k);
        if (op == "get") {
            if (it == where.end()) { out += "-1\n"; continue; }
            order.splice(order.end(), order, it->second);         // move to the back
            out += to_string(it->second->second) + "\n";
        } else {
            long long v; cin >> v;
            if (it != where.end()) {
                it->second->second = v;
                order.splice(order.end(), order, it->second);
                continue;
            }
            order.push_back({k, v});
            where[k] = prev(order.end());
            if ((int)order.size() > cap) {                         // evict the front
                where.erase(order.front().first);
                order.pop_front();
            }
        }
    }
    cout << (out.empty() ? "NONE\n" : out);
}
