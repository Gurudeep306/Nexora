#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> s(n), d(n);
    for (int i = 0; i < n; i++) cin >> s[i] >> d[i];
    vector<int> order(n);
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int x, int y) { return s[x] < s[y]; });
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> ready;   // (duration, index)
    long long t = 0;
    int j = 0;
    string out;
    for (int done = 0; done < n; done++) {
        if (ready.empty() && t < s[order[j]]) t = s[order[j]];   // idle until the next arrival
        while (j < n && s[order[j]] <= t) { ready.push({d[order[j]], order[j]}); j++; }
        auto [dur, i] = ready.top();
        ready.pop();
        out += (done ? " " : "") + to_string(i);
        t += dur;
    }
    cout << out << "\n";
}
