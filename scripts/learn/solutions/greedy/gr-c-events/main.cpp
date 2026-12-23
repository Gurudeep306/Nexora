#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<pair<long long,long long>> ev(n);
    for (auto& [s, e] : ev) cin >> s >> e;
    sort(ev.begin(), ev.end());                         // by start
    priority_queue<long long, vector<long long>, greater<long long>> ends;
    long long day = 0; int i = 0, count = 0;
    while (i < n || !ends.empty()) {
        if (ends.empty()) day = max(day, ev[i].first);  // jump over empty days
        while (i < n && ev[i].first <= day) ends.push(ev[i++].second);
        while (!ends.empty() && ends.top() < day) ends.pop();   // already over
        if (!ends.empty()) { ends.pop(); count++; day++; }      // soonest-ending first
    }
    cout << count << "\n";
}
