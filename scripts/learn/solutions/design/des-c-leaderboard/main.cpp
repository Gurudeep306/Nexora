#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q; cin >> q;
    unordered_map<int, long long> score;
    string op, out;
    while (q--) {
        cin >> op;
        if (op == "add") { int p; long long s; cin >> p >> s; score[p] += s; }
        else if (op == "reset") { int p; cin >> p; score.erase(p); }
        else {
            int k; cin >> k;
            priority_queue<long long, vector<long long>, greater<long long>> heap;   // min-heap of the best k
            for (auto &[p, s] : score) {
                heap.push(s);
                if ((int)heap.size() > k) heap.pop();             // drop the smallest
            }
            long long sum = 0;
            while (!heap.empty()) { sum += heap.top(); heap.pop(); }
            out += to_string(sum) + "\n";
        }
    }
    cout << (out.empty() ? "NONE\n" : out);
}
