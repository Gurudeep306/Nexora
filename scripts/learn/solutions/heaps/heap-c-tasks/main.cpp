#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    // (−priority, name): the smallest pair is the highest priority, then the first name
    priority_queue<pair<long long, string>, vector<pair<long long, string>>, greater<>> h;
    string op, name, out;
    while (q--) {
        cin >> op;
        if (op == "add") {
            long long p;
            cin >> name >> p;
            h.push({-p, name});
        } else if (h.empty()) out += "EMPTY\n";
        else {
            out += h.top().second + "\n";
            h.pop();
        }
    }
    cout << out;
}
