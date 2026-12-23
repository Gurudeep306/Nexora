#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q; cin >> q;
    vector<vector<pair<int, long long>>> posts(501);       // per user: (time, id), oldest first
    vector<set<int>> follows(501);
    int clock = 0;
    string op, out;
    while (q--) {
        cin >> op;
        if (op == "post") { int u; long long id; cin >> u >> id; posts[u].push_back({++clock, id}); }
        else if (op == "follow") { int a, b; cin >> a >> b; if (a != b) follows[a].insert(b); }
        else if (op == "unfollow") { int a, b; cin >> a >> b; follows[a].erase(b); }
        else {
            int u; cin >> u;
            priority_queue<tuple<int, int, int>> heap;     // (time, user, index): newest on top
            auto add = [&](int v) { if (!posts[v].empty()) heap.push({posts[v].back().first, v, (int)posts[v].size() - 1}); };
            add(u);
            for (int v : follows[u]) add(v);
            string feed;
            for (int k = 0; k < 10 && !heap.empty(); k++) {
                auto [tm, v, j] = heap.top(); heap.pop();
                if (!feed.empty()) feed += ' ';
                feed += to_string(posts[v][j].second);
                if (j > 0) heap.push({posts[v][j - 1].first, v, j - 1});   // next newest from v
            }
            out += (feed.empty() ? "-" : feed) + "\n";
        }
    }
    cout << (out.empty() ? "NONE\n" : out);
}
