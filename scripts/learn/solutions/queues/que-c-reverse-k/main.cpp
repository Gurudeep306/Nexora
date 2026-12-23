#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    queue<long long> q;
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); q.push(x); }
    stack<long long> st;
    for (int i = 0; i < k; i++) { st.push(q.front()); q.pop(); }    // 1. first k onto the stack
    while (!st.empty()) { q.push(st.top()); st.pop(); }             // 2. back into the queue, reversed
    for (int i = 0; i < n - k; i++) { q.push(q.front()); q.pop(); } // 3. the rest goes behind them
    string out;
    while (!q.empty()) { out += to_string(q.front()); q.pop(); out += q.empty() ? '\n' : ' '; }
    fputs(out.c_str(), stdout);
}
