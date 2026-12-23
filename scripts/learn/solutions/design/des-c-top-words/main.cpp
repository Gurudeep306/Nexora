#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q; cin >> q;
    unordered_map<string, int> cnt;
    // a before b means a ranks higher: more frequent, then alphabetical
    auto better = [](const pair<int, string> &a, const pair<int, string> &b) {
        return a.first != b.first ? a.first > b.first : a.second < b.second;
    };
    string op, out;
    while (q--) {
        cin >> op;
        if (op == "add") { string w; cin >> w; cnt[w]++; continue; }
        int k; cin >> k;
        priority_queue<pair<int, string>, vector<pair<int, string>>, decltype(better)> heap(better);   // worst on top
        for (auto &[w, c] : cnt) {
            heap.push({c, w});
            if ((int)heap.size() > k) heap.pop();
        }
        vector<string> best;
        while (!heap.empty()) { best.push_back(heap.top().second); heap.pop(); }
        reverse(best.begin(), best.end());
        string line;
        for (auto &w : best) { if (!line.empty()) line += ' '; line += w; }
        out += (line.empty() ? "-" : line) + "\n";
    }
    cout << (out.empty() ? "NONE\n" : out);
}
