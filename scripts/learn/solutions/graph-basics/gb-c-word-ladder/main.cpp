#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string begin, end;
    int n;
    cin >> begin >> end >> n;
    unordered_set<string> words;
    for (int i = 0; i < n; i++) {
        string w;
        cin >> w;
        words.insert(w);
    }
    if (!words.count(end)) { cout << 0 << '\n'; return 0; }
    unordered_map<string, int> dist;
    dist[begin] = 1;  // counted in words, so the start is 1
    queue<string> q;
    q.push(begin);
    while (!q.empty()) {
        string w = q.front();
        q.pop();
        int dw = dist[w];
        if (w == end) { cout << dw << '\n'; return 0; }
        for (size_t i = 0; i < w.size(); i++) {
            char orig = w[i];
            for (char ch = 'a'; ch <= 'z'; ch++) {
                if (ch == orig) continue;
                w[i] = ch;  // every one-letter change, then one set lookup
                if (words.count(w) && !dist.count(w)) {
                    dist[w] = dw + 1;
                    q.push(w);
                }
            }
            w[i] = orig;
        }
    }
    cout << 0 << '\n';
    return 0;
}
