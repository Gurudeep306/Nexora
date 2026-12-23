#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<long long, long long>> ev;
    for (int i = 0; i < n; i++) {
        long long l, r, w;
        scanf("%lld %lld %lld", &l, &r, &w);
        ev.push_back({l, w});
        ev.push_back({r + 1, -w});
    }
    sort(ev.begin(), ev.end());
    vector<long long> xs, pref;
    long long run = 0;
    for (size_t i = 0; i < ev.size(); i++) {
        run += ev[i].second;
        if (i + 1 == ev.size() || ev[i + 1].first != ev[i].first) { xs.push_back(ev[i].first); pref.push_back(run); }
    }
    int q;
    scanf("%d", &q);
    string out;
    while (q--) {
        long long x;
        scanf("%lld", &x);
        long i = long(upper_bound(xs.begin(), xs.end(), x) - xs.begin()) - 1;
        out += to_string(i >= 0 ? pref[i] : 0);
        out += '\n';
    }
    fputs(out.c_str(), stdout);
}
