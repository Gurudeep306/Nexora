#include <bits/stdc++.h>
using namespace std;

vector<int> par;
int findFree(int h) {                       // latest free hour ≤ h (0 = none)
    while (par[h] != h) { par[h] = par[par[h]]; h = par[h]; }
    return h;
}

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<pair<long long,long long>> job(n);       // (profit, deadline)
    for (auto& [p, d] : job) cin >> d >> p;
    sort(job.rbegin(), job.rend());                 // richest first
    par.resize(n + 1);
    iota(par.begin(), par.end(), 0);
    long long total = 0;
    for (auto [p, d] : job) {
        int h = findFree((int)min<long long>(d, n));
        if (h > 0) { total += p; par[h] = h - 1; }  // hour h is now used
    }
    cout << total << "\n";
}
