#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long B; int q;
    cin >> B >> q;
    list<pair<long long, long long>> order;                       // (key, size), front = least recent
    unordered_map<long long, list<pair<long long, long long>>::iterator> where;
    long long used = 0;
    string op, out;
    while (q--) {
        long long k; cin >> op >> k;
        auto it = where.find(k);
        if (op == "get") {
            if (it == where.end()) { out += "-1\n"; continue; }
            order.splice(order.end(), order, it->second);
            out += to_string(it->second->second) + "\n";
            continue;
        }
        long long sz; cin >> sz;
        if (it != where.end()) { used -= it->second->second; order.erase(it->second); }
        order.push_back({k, sz});
        where[k] = prev(order.end());
        used += sz;
        int ev = 0;
        while (used > B) {                                         // evict until it fits
            used -= order.front().second;
            where.erase(order.front().first);
            order.pop_front();
            ev++;
        }
        out += "evicted " + to_string(ev) + "\n";
    }
    cout << out;
}
