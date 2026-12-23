#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q; cin >> q;
    vector<long long> arr;
    unordered_map<long long, int> pos;                // element -> its index in arr
    string op, out;
    while (q--) {
        long long x; cin >> op >> x;
        if (op == "insert") {
            if (pos.count(x)) { out += "false\n"; continue; }
            pos[x] = arr.size(); arr.push_back(x);
            out += "true\n";
        } else if (op == "remove") {
            auto it = pos.find(x);
            if (it == pos.end()) { out += "false\n"; continue; }
            int i = it->second;
            long long last = arr.back();
            arr[i] = last; pos[last] = i;             // fill the hole with the last element
            arr.pop_back(); pos.erase(x);
            out += "true\n";
        } else {
            out += (x < (long long)arr.size() ? to_string(arr[x]) : string("-1")) + "\n";
        }
    }
    cout << out;
}
