#include <bits/stdc++.h>
using namespace std;

int n, k;
long long best;
vector<long long> t, load;

void go(int i) {
    if (i == n) { best = *max_element(load.begin(), load.end()); return; }
    for (int j = 0; j < k; j++) {
        if (load[j] + t[i] >= best) continue;     // bound: cannot beat the best so far
        bool seen = false;                        // equal loads are interchangeable
        for (int q = 0; q < j; q++) if (load[q] == load[j]) { seen = true; break; }
        if (seen) continue;
        load[j] += t[i];
        go(i + 1);
        load[j] -= t[i];
    }
}

int main() {
    cin >> n >> k; t.resize(n);
    best = 0;
    for (auto& x : t) { cin >> x; best += x; }    // one worker doing everything
    sort(t.rbegin(), t.rend());                   // biggest first
    load.assign(k, 0);
    if (k == 1) { cout << best << "\n"; return 0; }
    best++;                                       // so the all-in-one plan is still found
    go(0);
    cout << best << "\n";
}
