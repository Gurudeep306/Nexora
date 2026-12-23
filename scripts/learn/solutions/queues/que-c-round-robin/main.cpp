#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    queue<pair<int, int>> ready;                  // (process, time left)
    for (int i = 0; i < n; i++) { int b; scanf("%d", &b); ready.push({i, b}); }
    vector<long long> finish(n);
    long long t = 0;
    while (!ready.empty()) {
        auto [i, left] = ready.front();
        ready.pop();
        int run = min(q, left);
        t += run;
        if (left > run) ready.push({i, left - run});   // not done: back of the line
        else finish[i] = t;
    }
    for (int i = 0; i < n; i++) printf(i + 1 == n ? "%lld\n" : "%lld ", finish[i]);
}
