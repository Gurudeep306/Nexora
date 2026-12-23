#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> D(1000002, 0);
    for (int i = 0; i < n; i++) {
        int s, e;
        cin >> s >> e;
        D[s]++;                                      // a meeting starts
        D[e]--;                                      // and frees its room at e
    }
    int run = 0, best = 0;
    for (int x : D) { run += x; best = max(best, run); }
    cout << best << '\n';
}
