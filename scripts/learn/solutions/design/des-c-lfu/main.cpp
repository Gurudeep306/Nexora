#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int cap, q;
    cin >> cap >> q;
    unordered_map<long long, long long> val;
    unordered_map<long long, int> freq;
    unordered_map<int, list<long long>> bucket;                    // count -> keys, front = least recent
    unordered_map<long long, list<long long>::iterator> where;
    int minf = 0;
    auto touch = [&](long long k) {
        int f = freq[k];
        bucket[f].erase(where[k]);
        if (bucket[f].empty()) { bucket.erase(f); if (minf == f) minf = f + 1; }
        freq[k] = f + 1;
        bucket[f + 1].push_back(k);
        where[k] = prev(bucket[f + 1].end());
    };
    string op, out;
    while (q--) {
        long long k; cin >> op >> k;
        if (op == "get") {
            if (!val.count(k)) { out += "-1\n"; continue; }
            touch(k);
            out += to_string(val[k]) + "\n";
            continue;
        }
        long long v; cin >> v;
        if (val.count(k)) { val[k] = v; touch(k); continue; }
        if ((int)val.size() == cap) {                              // evict first
            auto &b = bucket[minf];
            long long old = b.front();
            b.pop_front();
            if (b.empty()) bucket.erase(minf);
            val.erase(old); freq.erase(old); where.erase(old);
        }
        val[k] = v; freq[k] = 1;
        bucket[1].push_back(k);
        where[k] = prev(bucket[1].end());
        minf = 1;
    }
    cout << (out.empty() ? "NONE\n" : out);
}
