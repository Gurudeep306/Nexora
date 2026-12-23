#include <bits/stdc++.h>
using namespace std;

int main() {
    string target;
    int k;
    cin >> target >> k;
    vector<char> dead(10000, 0);
    for (int i = 0; i < k; i++) {
        string s;
        cin >> s;
        dead[stoi(s)] = 1;
    }
    int tgt = stoi(target);
    const int place[4] = {1, 10, 100, 1000};
    if (dead[0]) { cout << -1 << '\n'; return 0; }
    vector<int> dist(10000, -1);
    queue<int> q;
    dist[0] = 0;
    q.push(0);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        if (u == tgt) { cout << dist[u] << '\n'; return 0; }
        for (int p : place) {
            int d = (u / p) % 10;
            for (int nd : {(d + 1) % 10, (d + 9) % 10}) {  // one step up or down, wrapping
                int v = u + (nd - d) * p;
                if (dist[v] == -1 && !dead[v]) { dist[v] = dist[u] + 1; q.push(v); }
            }
        }
    }
    cout << -1 << '\n';
    return 0;
}
